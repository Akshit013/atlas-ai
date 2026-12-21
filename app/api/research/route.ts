import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

type Annotation = { type?: string; url?: string; title?: string };
type OutputContent = { type?: string; text?: string; annotations?: Annotation[] };
type OutputItem = { type?: string; content?: OutputContent[] };
type ResponsesPayload = { output_text?: string; output?: OutputItem[]; error?: { message?: string } };

const ALLOWED_PLATFORMS = new Set(["Instagram", "YouTube", "Facebook", "X"]);

export async function POST(request: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is missing. Add it to .env.local to enable Scout research." },
      { status: 503 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json({ error: "Request body must be a JSON object." }, { status: 400 });
  }

  const body = rawBody as Record<string, unknown>;
  const topic = typeof body.topic === "string" ? body.topic.trim() : "";
  if (topic.length < 3 || topic.length > 300) {
    return NextResponse.json({ error: "Enter a topic between 3 and 300 characters." }, { status: 400 });
  }

  const audience = typeof body.audience === "string" && body.audience.trim()
    ? body.audience.trim().slice(0, 300)
    : "curious general audience";

  const requestedPlatforms = Array.isArray(body.platforms) ? body.platforms : [];
  const platforms = requestedPlatforms
    .filter((platform): platform is string => typeof platform === "string" && ALLOWED_PLATFORMS.has(platform))
    .slice(0, 4);

  const input = [
    {
      role: "system",
      content: "You are Scout, the research agent for ATLAS AI. Produce useful, evidence-led research for a creator. Search the web for current information. Prefer primary sources, official announcements and reputable publishers. Never fabricate sources, statistics, dates or quotations. Distinguish sourced facts from your recommendations. Cite dates explicitly and flag uncertainty."
    },
    {
      role: "user",
      content: `Research topic/niche: ${topic}
Target audience: ${audience}
Target platforms: ${platforms.length ? platforms.join(", ") : "Instagram, YouTube, Facebook and X"}

Create a concise but useful creator research brief with these sections:
1. EXECUTIVE SUMMARY
2. WHAT IS HAPPENING NOW — include dates and source-backed developments
3. CONTENT OPPORTUNITIES — rank five distinct ideas; for each give a strong hook, one-sentence angle, why the audience may care, and suggested format
4. PLATFORM ADAPTATION — explain how to adapt the strongest idea for an Instagram carousel, short-form video, Facebook post and X thread
5. FACT-CHECK NOTES — identify claims that need caution or further verification
6. SOURCES — cite the sources used with publisher and publication date where available

Avoid generic advice. Do not call a topic viral or trending unless the retrieved evidence supports that description. Make the report clear enough for a content strategist to turn into a production brief.`
    }
  ];

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-6.3-astra",
        tools: [{ type: "web_search" }],
        input,
        max_output_tokens: 4500
      }),
      signal: AbortSignal.timeout(55_000)
    });

    const data = (await response.json()) as ResponsesPayload;
    if (!response.ok) {
      const message = data.error?.message || `OpenAI request failed (${response.status}).`;
      return NextResponse.json({ error: message }, { status: response.status });
    }

    const content = (data.output ?? []).flatMap(item => item.content ?? []);
    const result = data.output_text || content
      .filter(item => item.type === "output_text")
      .map(item => item.text ?? "")
      .join("\n");

    if (!result.trim()) {
      return NextResponse.json({ error: "Scout received no text from the research provider. Please try again." }, { status: 502 });
    }

    const seen = new Set<string>();
    const sources = content.flatMap(item => item.annotations ?? [])
      .filter(annotation => annotation.type === "url_citation" && typeof annotation.url === "string")
      .filter(annotation => {
        try {
          const url = new URL(annotation.url as string);
          if (url.protocol !== "https:" && url.protocol !== "http:") return false;
          if (seen.has(url.toString())) return false;
          seen.add(url.toString());
          return true;
        } catch {
          return false;
        }
      })
      .map(annotation => ({ title: annotation.title || annotation.url || "Source", url: annotation.url as string }));

    return NextResponse.json({
      result,
      sources,
      model: process.env.OPENAI_MODEL || "gpt-6.3-astra"
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected research error.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
