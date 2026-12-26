export type OllamaModel = {
  name: string;
  model: string;
  size?: number;
  modified_at?: string;
};

type OllamaTagsResponse = { models?: OllamaModel[] };
type OllamaChatResponse = { message?: { role?: string; content?: string }; error?: string };

const DEFAULT_BASE_URL = "http://127.0.0.1:11434";
const DEFAULT_MODEL = "qwen3.5:4b";

export function ollamaConfig() {
  const baseUrl = (process.env.OLLAMA_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
  const model = process.env.OLLAMA_MODEL || DEFAULT_MODEL;

  let parsed: URL;
  try {
    parsed = new URL(baseUrl);
  } catch {
    throw new Error("OLLAMA_BASE_URL must be a valid local Ollama URL.");
  }

  // ATLAS calls Ollama from its server process. Keep it loopback-only by default
  // so a modified environment variable cannot silently turn this into a remote API.
  const loopbackHosts = new Set(["127.0.0.1", "localhost", "[::1]"]);
  if (parsed.protocol !== "http:" || !loopbackHosts.has(parsed.hostname)) {
    throw new Error("ATLAS local mode only allows Ollama on this Mac (127.0.0.1 / localhost).");
  }

  return { baseUrl, model };
}

export async function listOllamaModels(): Promise<OllamaModel[]> {
  const { baseUrl } = ollamaConfig();
  const response = await fetch(`${baseUrl}/api/tags`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(4000),
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Ollama returned HTTP ${response.status}.`);
  }

  const data = (await response.json()) as OllamaTagsResponse;
  return Array.isArray(data.models) ? data.models : [];
}

export async function chatWithLocalModel(
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  options: { temperature?: number; numCtx?: number; numPredict?: number; think?: boolean; timeoutMs?: number } = {}
): Promise<{ text: string; model: string }> {
  const { baseUrl, model } = ollamaConfig();

  const response = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      model,
      messages,
      stream: false,
      keep_alive: process.env.OLLAMA_KEEP_ALIVE || "10m",
      // Qwen 3.5 reasons by default; disabling thinking is much faster for routine content tasks.
      think: options.think ?? false,
      options: {
        temperature: options.temperature ?? 0.25,
        num_ctx: options.numCtx ?? 4096,
        num_predict: options.numPredict ?? 1200
      }
    }),
    signal: AbortSignal.timeout(options.timeoutMs ?? 150_000),
    cache: "no-store"
  });

  const data = (await response.json().catch(() => ({}))) as OllamaChatResponse;
  if (!response.ok) {
    const detail = data.error || `Ollama returned HTTP ${response.status}.`;
    if (response.status === 404 || /model .*not found/i.test(detail)) {
      throw new Error(`The local model "${model}" is not installed. Run: ollama pull ${model}`);
    }
    throw new Error(detail);
  }

  const text = data.message?.content?.trim();
  if (!text) throw new Error("The local model returned an empty response.");

  return { text, model };
}

export function isModelInstalled(models: OllamaModel[], expectedModel: string): boolean {
  return models.some(item => item.name === expectedModel || item.model === expectedModel);
}
