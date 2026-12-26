import { randomInt } from "node:crypto";

type ComfyNodeInfo = {
  input?: {
    required?: Record<string, unknown>;
  };
};

type ComfyObjectInfo = Record<string, ComfyNodeInfo>;
type ComfyImageRef = { filename: string; subfolder?: string; type?: string };
type ComfyHistoryItem = {
  outputs?: Record<string, { images?: ComfyImageRef[] }>;
  status?: { status_str?: string; completed?: boolean; messages?: unknown[] };
};
type ComfyHistoryResponse = Record<string, ComfyHistoryItem>;

export type ImageRatio = "square" | "portrait" | "story" | "landscape";

export type ComfyConfig = {
  baseUrl: string;
};

export function getComfyConfig(): ComfyConfig {
  const baseUrl = (process.env.COMFYUI_BASE_URL || "http://127.0.0.1:8188").replace(/\/+$/, "");
  let parsed: URL;
  try {
    parsed = new URL(baseUrl);
  } catch {
    throw new Error("COMFYUI_BASE_URL must be a valid local ComfyUI URL.");
  }

  const loopbackHosts = new Set(["127.0.0.1", "localhost", "[::1]"]);
  if (parsed.protocol !== "http:" || !loopbackHosts.has(parsed.hostname)) {
    throw new Error("ATLAS only connects to ComfyUI running locally on this Mac.");
  }
  return { baseUrl };
}

async function getJson<T>(url: string, timeoutMs = 7000): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!response.ok) throw new Error("ComfyUI returned HTTP " + response.status + ".");
  return response.json() as Promise<T>;
}

export async function getComfyStatus(): Promise<{
  reachable: boolean;
  checkpoints: string[];
  error?: string;
}> {
  const { baseUrl } = getComfyConfig();
  try {
    const [systemInfo, nodeInfo] = await Promise.all([
      getJson<Record<string, unknown>>(baseUrl + "/system_stats"),
      getJson<ComfyObjectInfo>(baseUrl + "/object_info/CheckpointLoaderSimple")
    ]);
    void systemInfo;
    const raw = nodeInfo.CheckpointLoaderSimple?.input?.required?.ckpt_name;
    const choices = Array.isArray(raw) && Array.isArray(raw[0]) ? raw[0] : [];
    const checkpoints = choices.filter((item): item is string => typeof item === "string");
    return { reachable: true, checkpoints };
  } catch (error) {
    return {
      reachable: false,
      checkpoints: [],
      error: error instanceof Error ? error.message : "ComfyUI is unavailable."
    };
  }
}

export function imageDimensions(ratio: ImageRatio): { width: number; height: number } {
  switch (ratio) {
    case "portrait":
      return { width: 512, height: 640 };
    case "story":
      return { width: 512, height: 896 };
    case "landscape":
      return { width: 768, height: 512 };
    default:
      return { width: 640, height: 640 };
  }
}

export function buildImageWorkflow(input: {
  prompt: string;
  negativePrompt: string;
  checkpoint: string;
  ratio: ImageRatio;
  steps?: number;
  seed?: number;
}): Record<string, { class_type: string; inputs: Record<string, unknown> }> {
  const { width, height } = imageDimensions(input.ratio);
  const seed = input.seed ?? randomInt(1, 2_147_483_647);
  const steps = Math.max(12, Math.min(input.steps ?? 18, 24));

  return {
    "1": {
      class_type: "CheckpointLoaderSimple",
      inputs: { ckpt_name: input.checkpoint }
    },
    "2": {
      class_type: "CLIPTextEncode",
      inputs: { text: input.prompt, clip: ["1", 1] }
    },
    "3": {
      class_type: "CLIPTextEncode",
      inputs: { text: input.negativePrompt, clip: ["1", 1] }
    },
    "4": {
      class_type: "EmptyLatentImage",
      inputs: { width, height, batch_size: 1 }
    },
    "5": {
      class_type: "KSampler",
      inputs: {
        seed,
        steps,
        cfg: 6.5,
        sampler_name: "euler",
        scheduler: "normal",
        denoise: 1,
        model: ["1", 0],
        positive: ["2", 0],
        negative: ["3", 0],
        latent_image: ["4", 0]
      }
    },
    "6": {
      class_type: "VAEDecode",
      inputs: { samples: ["5", 0], vae: ["1", 2] }
    },
    "7": {
      class_type: "SaveImage",
      inputs: { filename_prefix: "ATLAS/visual", images: ["6", 0] }
    }
  };
}

export async function submitComfyWorkflow(
  workflow: Record<string, { class_type: string; inputs: Record<string, unknown> }>
): Promise<{ promptId: string; queueNumber: number }> {
  const { baseUrl } = getComfyConfig();
  const response = await fetch(baseUrl + "/prompt", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ prompt: workflow }),
    cache: "no-store",
    signal: AbortSignal.timeout(15000)
  });
  const data = await response.json() as {
    prompt_id?: string;
    number?: number;
    error?: { message?: string } | string;
    node_errors?: unknown;
  };

  if (!response.ok || !data.prompt_id) {
    const detail = typeof data.error === "string"
      ? data.error
      : data.error?.message || "ComfyUI rejected the workflow.";
    throw new Error(detail);
  }
  return { promptId: data.prompt_id, queueNumber: data.number ?? 0 };
}

export async function getComfyHistory(promptId: string): Promise<ComfyHistoryItem | null> {
  const { baseUrl } = getComfyConfig();
  const history = await getJson<ComfyHistoryResponse>(
    baseUrl + "/history/" + encodeURIComponent(promptId),
    7000
  );
  return history[promptId] ?? null;
}

export async function downloadComfyImage(image: ComfyImageRef): Promise<Buffer> {
  const { baseUrl } = getComfyConfig();
  const params = new URLSearchParams({
    filename: image.filename,
    subfolder: image.subfolder || "",
    type: image.type || "output"
  });
  const response = await fetch(baseUrl + "/view?" + params.toString(), {
    cache: "no-store",
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error("ComfyUI could not return the generated image (HTTP " + response.status + ").");
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!bytes.length || bytes.length > 30 * 1024 * 1024) {
    throw new Error("Generated image was empty or exceeded the 30 MB local asset limit.");
  }
  return bytes;
}
