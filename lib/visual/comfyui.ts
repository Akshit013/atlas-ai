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

function validateComfyUrl(value: string): string {
  const baseUrl = value.replace(/\/+$/, "");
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
  return baseUrl;
}

export function getComfyConfig(): ComfyConfig {
  return { baseUrl: validateComfyUrl(process.env.COMFYUI_BASE_URL || "http://127.0.0.1:8188") };
}

function getComfyCandidates(): string[] {
  const configured = process.env.COMFYUI_BASE_URL?.trim();
  const primary = configured ? validateComfyUrl(configured) : "http://127.0.0.1:8188";
  const candidates = [primary];

  // Comfy Desktop builds may use port 8000, while standard ComfyUI commonly
  // uses 8188. Try both local defaults unless the owner chose a custom port.
  const parsed = new URL(primary);
  if (parsed.port === "8188") candidates.push("http://127.0.0.1:8000");
  if (parsed.port === "8000") candidates.push("http://127.0.0.1:8188");
  if (!configured) candidates.push("http://127.0.0.1:8001", "http://127.0.0.1:8189");

  return [...new Set(candidates)];
}

export async function resolveComfyConfig(): Promise<ComfyConfig> {
  const candidates = getComfyCandidates();
  const results = await Promise.all(candidates.map(async baseUrl => {
    try {
      const response = await fetch(baseUrl + "/system_stats", {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(2500)
      });
      return response.ok ? baseUrl : null;
    } catch {
      return null;
    }
  }));
  const baseUrl = results.find((value): value is string => Boolean(value));
  if (!baseUrl) {
    throw new Error("No local ComfyUI server found. Open your ComfyUI build in Desktop and confirm it says Running. ATLAS checked ports 8188, 8000, 8001 and 8189.");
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
  baseUrl?: string;
  error?: string;
}> {
  let baseUrl = "";
  try {
    ({ baseUrl } = await resolveComfyConfig());
  } catch (error) {
    return { reachable: false, checkpoints: [], error: error instanceof Error ? error.message : "ComfyUI is unavailable." };
  }
  try {
    const [systemInfo, nodeInfo] = await Promise.all([
      getJson<Record<string, unknown>>(baseUrl + "/system_stats"),
      getJson<ComfyObjectInfo>(baseUrl + "/object_info/CheckpointLoaderSimple")
    ]);
    void systemInfo;
    const raw = nodeInfo.CheckpointLoaderSimple?.input?.required?.ckpt_name;
    const choices = Array.isArray(raw) && Array.isArray(raw[0]) ? raw[0] : [];
    const checkpoints = choices.filter((item): item is string => typeof item === "string");
    return { reachable: true, checkpoints, baseUrl };
  } catch (error) {
    return {
      reachable: false,
      checkpoints: [],
      error: error instanceof Error ? error.message : "ComfyUI is unavailable."
    };
  }
}

export function isSdxlCheckpoint(checkpoint: string): boolean {
  return /sdxl|juggernaut.*xl|dreamshaper.*xl|realvisxl|animagine.*xl/i.test(checkpoint);
}

export function imageDimensions(
  ratio: ImageRatio,
  sdxl = false
): { width: number; height: number } {
  if (sdxl) {
    // Conservative SDXL sizes for a 16 GB Apple Silicon Mac.
    // These remain close to SDXL's training scale without immediately
    // pushing the machine to the model card's 832x1216 maximum preset.
    switch (ratio) {
      case "portrait":
        return { width: 768, height: 960 };
      case "story":
        return { width: 640, height: 1152 };
      case "landscape":
        return { width: 960, height: 640 };
      default:
        return { width: 896, height: 896 };
    }
  }

  switch (ratio) {
    case "portrait":
      return { width: 512, height: 640 };
    case "story":
      return { width: 512, height: 768 };
    case "landscape":
      return { width: 640, height: 384 };
    default:
      return { width: 512, height: 512 };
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
  const sdxl = isSdxlCheckpoint(input.checkpoint);
  const { width, height } = imageDimensions(input.ratio, sdxl);
  const seed = input.seed ?? randomInt(1, 2_147_483_647);
  const steps = sdxl
    ? Math.max(28, Math.min(input.steps ?? 32, 40))
    : Math.max(20, Math.min(input.steps ?? 26, 30));
  const cfg = sdxl ? 5.0 : 7.0;

  const positiveEncoder = sdxl
    ? {
        class_type: "CLIPTextEncodeSDXL",
        inputs: {
          clip: ["1", 1],
          text_g: input.prompt,
          text_l: input.prompt,
          width,
          height,
          crop_w: 0,
          crop_h: 0,
          target_width: width,
          target_height: height
        }
      }
    : {
        class_type: "CLIPTextEncode",
        inputs: { text: input.prompt, clip: ["1", 1] }
      };

  const negativeEncoder = sdxl
    ? {
        class_type: "CLIPTextEncodeSDXL",
        inputs: {
          clip: ["1", 1],
          text_g: input.negativePrompt,
          text_l: input.negativePrompt,
          width,
          height,
          crop_w: 0,
          crop_h: 0,
          target_width: width,
          target_height: height
        }
      }
    : {
        class_type: "CLIPTextEncode",
        inputs: { text: input.negativePrompt, clip: ["1", 1] }
      };

  return {
    "1": {
      class_type: "CheckpointLoaderSimple",
      inputs: { ckpt_name: input.checkpoint }
    },
    "2": positiveEncoder,
    "3": negativeEncoder,
    "4": {
      class_type: "EmptyLatentImage",
      inputs: { width, height, batch_size: 1 }
    },
    "5": {
      class_type: "KSampler",
      inputs: {
        seed,
        steps,
        cfg,
        sampler_name: "dpmpp_2m",
        scheduler: "karras",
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
  const { baseUrl } = await resolveComfyConfig();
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
  const { baseUrl } = await resolveComfyConfig();
  const history = await getJson<ComfyHistoryResponse>(
    baseUrl + "/history/" + encodeURIComponent(promptId),
    7000
  );
  return history[promptId] ?? null;
}

export async function downloadComfyImage(image: ComfyImageRef): Promise<Buffer> {
  const { baseUrl } = await resolveComfyConfig();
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
