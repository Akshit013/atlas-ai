import { NextResponse } from "next/server";
import { getComfyStatus } from "@/lib/visual/comfyui";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const status = await getComfyStatus();
    return NextResponse.json({
      ...status,
      configured: true,
      detectedUrl: status.baseUrl || null
    });
  } catch (error) {
    return NextResponse.json({
      reachable: false,
      checkpoints: [],
      configured: false,
      error: error instanceof Error ? error.message : "Could not inspect local ComfyUI."
    }, { status: 500 });
  }
}
