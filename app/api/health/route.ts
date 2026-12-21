import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    name: "ATLAS AI",
    status: "ok",
    mode: "starter",
    integrations: {
      openai: Boolean(process.env.OPENAI_API_KEY),
      supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
      redis: Boolean(process.env.REDIS_URL)
    }
  });
}
