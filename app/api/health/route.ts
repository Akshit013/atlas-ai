import { NextResponse } from "next/server";
import { isModelInstalled, listOllamaModels, ollamaConfig } from "@/lib/ai/ollama";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const { model } = ollamaConfig();
  try {
    const models = await listOllamaModels();
    return NextResponse.json({
      name: "ATLAS AI",
      status: "ok",
      mode: "local-first",
      localAi: {
        provider: "Ollama",
        reachable: true,
        model,
        installed: isModelInstalled(models, model),
        availableModels: models.map(item => item.name)
      },
      integrations: {
        ollama: true,
        supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
        redis: Boolean(process.env.REDIS_URL)
      }
    });
  } catch (error) {
    return NextResponse.json({
      name: "ATLAS AI",
      status: "degraded",
      mode: "local-first",
      localAi: {
        provider: "Ollama",
        reachable: false,
        model,
        installed: false,
        availableModels: [],
        error: error instanceof Error ? error.message : "Ollama is unavailable."
      },
      integrations: {
        ollama: false,
        supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
        redis: Boolean(process.env.REDIS_URL)
      }
    });
  }
}
