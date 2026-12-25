import { NextResponse } from "next/server";
import { listContentDrafts } from "@/lib/local-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ items: listContentDrafts(30) });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Could not read local content history."
    }, { status: 500 });
  }
}
