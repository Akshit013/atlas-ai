import { NextResponse } from "next/server";
import { listVisualAssets } from "@/lib/local-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const assets = listVisualAssets(30).map(asset => ({
      id: asset.id,
      filename: asset.filename,
      prompt: asset.prompt,
      checkpoint: asset.checkpoint,
      ratio: asset.ratio,
      createdAt: asset.createdAt,
      url: "/api/visual/assets/" + asset.id
    }));
    return NextResponse.json({ assets });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Could not read local image history."
    }, { status: 500 });
  }
}
