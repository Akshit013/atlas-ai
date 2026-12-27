import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import {
  getVisualJob,
  listVisualAssets,
  saveVisualAsset,
  updateVisualJob
} from "@/lib/local-db";
import {
  downloadComfyImage,
  resolveComfyConfig,
  getComfyHistory
} from "@/lib/visual/comfyui";

export const runtime = "nodejs";
export const maxDuration = 30;
export const dynamic = "force-dynamic";

type QueueState = {
  queue_running?: unknown[];
  queue_pending?: unknown[];
};

function containsPrompt(items: unknown[] | undefined, promptId: string): boolean {
  return (items ?? []).some(item => JSON.stringify(item).includes(promptId));
}

function isExecutionError(messages: unknown[] | undefined): boolean {
  return (messages ?? []).some(message => JSON.stringify(message).includes("execution_error"));
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const job = getVisualJob(id);
  if (!job) return NextResponse.json({ error: "Image job not found." }, { status: 404 });

  if (job.status === "failed") {
    return NextResponse.json({ job, assets: [], error: job.error });
  }

  const existingAssets = listVisualAssets(100)
    .filter(asset => asset.jobId === id)
    .map(asset => ({
      id: asset.id,
      filename: asset.filename,
      prompt: asset.prompt,
      checkpoint: asset.checkpoint,
      ratio: asset.ratio,
      createdAt: asset.createdAt,
      url: "/api/visual/assets/" + asset.id
    }));

  if (job.status === "completed") return NextResponse.json({ job, assets: existingAssets });

  try {
    const history = await getComfyHistory(job.promptId);
    if (!history) {
      const { baseUrl } = await resolveComfyConfig();
      const queueResponse = await fetch(baseUrl + "/queue", {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(5000)
      });
      if (queueResponse.ok) {
        const queue = await queueResponse.json() as QueueState;
        const running = containsPrompt(queue.queue_running, job.promptId);
        const pending = containsPrompt(queue.queue_pending, job.promptId);
        updateVisualJob(id, {
          status: running ? "running" : "queued",
          queueNumber: pending ? (queue.queue_pending ?? []).findIndex(item => JSON.stringify(item).includes(job.promptId)) + 1 : 0
        });
      }
      return NextResponse.json({
        job: getVisualJob(id),
        assets: [],
        message: "Waiting for ComfyUI to start the image workflow."
      });
    }

    const statusText = history.status?.status_str?.toLowerCase() || "";
    if (statusText === "error" || isExecutionError(history.status?.messages)) {
      const error = "ComfyUI could not complete this image workflow. Check the ComfyUI console for the node error, then try again.";
      updateVisualJob(id, { status: "failed", error });
      return NextResponse.json({ job: getVisualJob(id), assets: [], error }, { status: 502 });
    }

    const imageRefs = Object.values(history.outputs ?? {})
      .flatMap(output => output.images ?? [])
      .slice(0, 3);

    if (!imageRefs.length) {
      if (history.status?.completed) {
        const error = "ComfyUI finished the workflow but did not return an image. Check that the workflow has a SaveImage node.";
        updateVisualJob(id, { status: "failed", error });
        return NextResponse.json({ job: getVisualJob(id), assets: [], error }, { status: 502 });
      }
      updateVisualJob(id, { status: "running" });
      return NextResponse.json({
        job: getVisualJob(id),
        assets: [],
        message: "ComfyUI is generating your image."
      });
    }

    const dataRoot = process.env.ATLAS_DATA_DIR
      ? path.resolve(process.env.ATLAS_DATA_DIR)
      : path.join(process.cwd(), "data");
    const outputDirectory = path.join(dataRoot, "media", "images");
    await mkdir(outputDirectory, { recursive: true });

    const completedAssets = [];
    for (const imageRef of imageRefs) {
      const bytes = await downloadComfyImage(imageRef);
      const assetId = randomUUID();
      const filename = "atlas-" + assetId.slice(0, 8) + ".png";
      const filePath = path.join(outputDirectory, assetId + ".png");
      await writeFile(filePath, bytes, { flag: "wx" });
      const asset = saveVisualAsset({
        jobId: id,
        filename,
        filePath,
        prompt: job.prompt,
        checkpoint: job.checkpoint,
        ratio: job.ratio,
        mimeType: "image/png"
      });
      completedAssets.push({
        id: asset.id,
        filename: asset.filename,
        prompt: asset.prompt,
        checkpoint: asset.checkpoint,
        ratio: asset.ratio,
        createdAt: asset.createdAt,
        url: "/api/visual/assets/" + asset.id
      });
    }

    updateVisualJob(id, { status: "completed" });
    return NextResponse.json({
      job: getVisualJob(id),
      assets: completedAssets,
      message: "Image generation completed and saved to this Mac."
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not check the image job.";
    return NextResponse.json({ job: getVisualJob(id), assets: existingAssets, error: message }, { status: 503 });
  }
}
