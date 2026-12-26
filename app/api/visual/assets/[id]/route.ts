import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getVisualAsset } from "@/lib/local-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const asset = getVisualAsset(id);
  if (!asset) return NextResponse.json({ error: "Image not found." }, { status: 404 });

  const root = path.resolve(process.env.ATLAS_DATA_DIR || path.join(process.cwd(), "data"), "media", "images");
  const filePath = path.resolve(asset.filePath);
  if (!filePath.startsWith(root + path.sep)) {
    return NextResponse.json({ error: "Invalid local image path." }, { status: 400 });
  }

  try {
    const bytes = await readFile(filePath);
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": asset.mimeType,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "private, max-age=3600",
        "Content-Disposition": "inline; filename=\"" + asset.filename.replace(/[^a-zA-Z0-9._-]/g, "_") + "\""
      }
    });
  } catch {
    return NextResponse.json({ error: "Generated image file is missing from local storage." }, { status: 404 });
  }
}
