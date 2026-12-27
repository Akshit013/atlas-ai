import { NextRequest, NextResponse } from "next/server";
import { createVisualJob } from "@/lib/local-db";
import {
  buildImageWorkflow,
  getComfyStatus,
  submitComfyWorkflow,
  type ImageRatio
} from "@/lib/visual/comfyui";

export const runtime = "nodejs";
export const maxDuration = 30;

const RATIOS = new Set<ImageRatio>(["square", "portrait", "story", "landscape"]);

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Request body must be a JSON object." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const prompt = typeof input.prompt === "string" ? input.prompt.trim() : "";
  const negativePrompt = typeof input.negativePrompt === "string"
    ? input.negativePrompt.trim().slice(0, 500)
    : "blurry, low quality, distorted, malformed, extra fingers, watermark, logo";
  const ratio = typeof input.ratio === "string" && RATIOS.has(input.ratio as ImageRatio)
    ? input.ratio as ImageRatio
    : "portrait";

  if (prompt.length < 8 || prompt.length > 1800) {
    return NextResponse.json({ error: "Describe the image in 8 to 1,800 characters." }, { status: 400 });
  }

  try {
    const status = await getComfyStatus();
    if (!status.reachable) {
      return NextResponse.json({
        error: "ATLAS cannot reach ComfyUI. Open ComfyUI Desktop on this Mac and keep it running.",
        detail: status.error
      }, { status: 503 });
    }

    if (!status.checkpoints.length) {
      return NextResponse.json({
        error: "ComfyUI is running, but no checkpoint model is installed. Add a compatible .safetensors checkpoint to ComfyUI/models/checkpoints, then restart or refresh ComfyUI."
      }, { status: 409 });
    }

    const requestedCheckpoint = typeof input.checkpoint === "string" ? input.checkpoint : "";
    const checkpoint = requestedCheckpoint && status.checkpoints.includes(requestedCheckpoint)
      ? requestedCheckpoint
      : status.checkpoints[0];

    const workflow = buildImageWorkflow({
      prompt,
      negativePrompt,
      checkpoint,
      ratio,
      steps: typeof input.steps === "number" ? input.steps : undefined
    });

    const submitted = await submitComfyWorkflow(workflow);
    const job = createVisualJob({
      promptId: submitted.promptId,
      prompt,
      negativePrompt,
      checkpoint,
      ratio,
      queueNumber: submitted.queueNumber
    });

    return NextResponse.json({
      job,
      checkpoint,
      modelFamily: /sdxl|juggernaut.*xl|dreamshaper.*xl|realvisxl|animagine.*xl/i.test(checkpoint) ? "SDXL" : "SD 1.5 / standard",
      generatedLocally: true,
      engine: "ComfyUI"
    }, { status: 202 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected local image generation error.";
    const isConnectionError = /fetch failed|ECONNREFUSED|ECONNRESET|timed out|abort/i.test(message);
    return NextResponse.json({
      error: isConnectionError
        ? "ATLAS could not connect to ComfyUI at 127.0.0.1:8188. Open ComfyUI Desktop and try again."
        : message
    }, { status: isConnectionError ? 503 : 502 });
  }
}
