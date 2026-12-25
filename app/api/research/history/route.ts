import { NextResponse } from "next/server";
import { listResearchRuns } from "@/lib/local-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ items: listResearchRuns(30) });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Could not read local research history."
    }, { status: 500 });
  }
}
