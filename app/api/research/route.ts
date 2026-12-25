import { NextRequest, NextResponse } from "next/server";
import { chatWithLocalModel } from "@/lib/ai/ollama";
import { discoverResearchSources } from "@/lib/research/sources";
import { saveResearchRun } from "@/lib/local-db";

export const runtime = "nodejs";
export const maxDuration = 180;

const ALLOWED_PLATFORMS = new Set(["Instagram", "YouTube", "Facebook", "X"]);

export async function POST(request: NextRequest) {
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

  try {
    const discovery = await discoverResearchSources(topic);

    if (!discovery.sources.length) {
      return NextResponse.json({
        error: "Free research sources returned no results. Try a broader topic or try again later.",
        warnings: discovery.warnings
      }, { status: 502 });
    }

    const sourcePack = discovery.sources.map((source, index) => {
      const date = source.publishedAt ? new Date(source.publishedAt).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata"
      }) : "date unavailable";
      return [
        `[S${index + 1}]`,
        `Title: ${source.title}`,
        `Publisher/domain: ${source.domain}`,
        `Published/seen: ${date}`,
        source.snippet ? `Feed snippet: ${source.snippet}` : "",
        `URL: ${source.url}`
      ].filter(Boolean).join("\n");
    }).join("\n\n");

    const response = await chatWithLocalModel([
      {
        role: "system",
        content: `You are Scout, ATLAS AI's local research analyst. You run entirely on the user's computer. You must be careful with evidence.

You are given search-result metadata and, sometimes, a short RSS snippet. You have NOT necessarily read the full linked articles. Do not present headline-level metadata as verified article content. Do not invent statistics, quotations, product features, dates, company announcements or market claims. Use only claims supported by the provided source records. Cite supporting records inline as [S1], [S2], etc. If evidence is thin, say so and recommend opening the source before publishing. Clearly separate observations from creative recommendations.

Return a practical creator research brief with:
1. EXECUTIVE SUMMARY — what the source set indicates and its limitations.
2. CURRENT DEVELOPMENTS — date-aware observations supported by source IDs.
3. FIVE CONTENT OPPORTUNITIES — each with rank, hook, angle, audience relevance, recommended format and source IDs; label ideas as recommendations, not facts.
4. PLATFORM ADAPTATION — an Instagram carousel, short video/YouTube Short, Facebook post and X thread concept.
5. FACT-CHECK CHECKLIST — what needs opening/verification before publishing.
6. RECOMMENDED NEXT ACTION — the strongest idea to develop.

Be specific, concise and honest. Do not claim that something is viral or trending merely because it appears in this result set.`
      },
      {
        role: "user",
        content: `Topic / niche: ${topic}
Target audience: ${audience}
Target platforms: ${platforms.length ? platforms.join(", ") : "Instagram, YouTube, Facebook and X"}
Research discovery providers: ${discovery.providers.join(", ") || "unknown"}

Analyze the following current public search results. They are evidence for discovery and topic selection, not a substitute for reading every full article.

${sourcePack}`
      }
    ], { temperature: 0.2, numCtx: 8192, timeoutMs: 150_000 });

    const researchId = saveResearchRun({
      topic,
      audience,
      result: response.text,
      sources: discovery.sources,
      providers: discovery.providers
    });

    return NextResponse.json({
      researchId,
      result: response.text,
      sources: discovery.sources,
      sourceProviders: discovery.providers,
      warnings: discovery.warnings,
      model: response.model,
      generatedLocally: true
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected local research error.";
    const isConnectionError = /fetch failed|ECONNREFUSED|timed out|abort/i.test(message);
    const isModelError = /not installed|model .*not found/i.test(message);
    return NextResponse.json({
      error: isConnectionError
        ? "ATLAS cannot reach Ollama. Open the Ollama app on your Mac and confirm it is running."
        : message,
      setupCommand: isModelError ? "ollama pull qwen3.5:4b" : undefined
    }, { status: isConnectionError || isModelError ? 503 : 502 });
  }
}
