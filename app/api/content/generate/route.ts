import { NextRequest, NextResponse } from "next/server";
import { chatWithLocalModel } from "@/lib/ai/ollama";
import { saveContentDraft } from "@/lib/local-db";

export const runtime = "nodejs";
export const maxDuration = 240;

const FORMATS = new Set(["carousel", "reel", "static", "thread"]);
const PLATFORMS = new Set(["Instagram", "YouTube", "Facebook", "X"]);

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
  const audience = typeof body.audience === "string" && body.audience.trim()
    ? body.audience.trim().slice(0, 300)
    : "curious general audience";
  const format = typeof body.format === "string" && FORMATS.has(body.format) ? body.format : "carousel";
  const platform = typeof body.platform === "string" && PLATFORMS.has(body.platform) ? body.platform : "Instagram";
  const sourceContext = typeof body.sourceContext === "string" ? body.sourceContext.slice(0, 12000) : "";

  if (topic.length < 3 || topic.length > 500) {
    return NextResponse.json({ error: "Enter a content topic between 3 and 500 characters." }, { status: 400 });
  }

  const formatInstructions: Record<string, string> = {
    carousel: "Create an Instagram carousel with 7 slides. For every slide include a short headline and concise body copy. Include a cover hook, a useful progression, a final CTA, a caption and 8-12 relevant hashtags.",
    reel: "Create a 30-45 second vertical short-video script. Include a 0-3 second hook, timed scenes, on-screen text, voiceover, visual direction, caption, CTA and 8-12 hashtags.",
    static: "Create one static social post concept. Include a clear visual brief, exact text to appear on the image, caption, CTA and 8-12 hashtags. Do not claim an image file has been generated.",
    thread: "Create an X thread of 6-9 concise posts. Make the opening strong, keep each post independently readable, include a useful progression and end with a CTA. Avoid URLs unless provided in the source context."
  };

  try {
    const response = await chatWithLocalModel([
      {
        role: "system",
        content: "You are ATLAS Writer, a precise social-content producer. Produce original, audience-aware content. Never invent facts, statistics, quotations or product capabilities. Treat supplied source context as the only factual evidence. If it lacks evidence, use clearly marked general framing or add a verification note. Avoid engagement bait and spammy hashtags. Output polished content, not your analysis of the prompt."
      },
      {
        role: "user",
        content: `Topic: ${topic}
Audience: ${audience}
Primary platform: ${platform}
Requested format: ${format}

Production instructions:
${formatInstructions[format]}

${sourceContext ? `Research context (use cautiously; verify important claims against its source links):\n${sourceContext}` : "No research context was supplied. Avoid specific factual claims that need sourcing."}

Use useful headings and clear line breaks. End with a short "FACT CHECK BEFORE POSTING" section listing anything that needs verification. For X, keep the thread within practical post lengths. For Instagram/YouTube/Facebook, adapt language and CTA to the named platform.`
      }
    ], { temperature: 0.55, numCtx: 4096, timeoutMs: 240_000 });

    const record = saveContentDraft({
      topic,
      audience,
      format,
      platform,
      output: response.text
    });

    return NextResponse.json({ item: record, model: response.model, generatedLocally: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected content generation error.";
    const isTimeout = /timed out|timeout|abort/i.test(message);
    const isConnectionError = /fetch failed|ECONNREFUSED|ECONNRESET|EHOSTUNREACH/i.test(message);
    const isUnavailable = isConnectionError || isTimeout || /not installed|model .*not found/i.test(message);
    const userMessage = isTimeout
      ? "Ollama is online, but the local model took too long to generate this draft. Retry; the first response can take longer while the model loads."
      : isConnectionError
        ? "Ollama was reachable during the health check, but the generation request could not connect. Restart the Ollama app and retry."
        : message;
    return NextResponse.json({ error: userMessage, detail: message }, { status: isUnavailable ? 503 : 502 });
  }
}
