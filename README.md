# ATLAS AI — Personal Content Operating System

ATLAS is a local-first personal AI content workstation for researching, planning, writing and producing visuals for Instagram, YouTube, Facebook and X.

## Current local features
- Responsive Next.js command-center dashboard.
- Local Ollama provider (default `qwen3.5:4b`); no paid model fallback.
- Scout uses free public GDELT and Google News RSS discovery, then creates a source-linked research brief locally.
- Research runs and Writer drafts persist in SQLite at `data/atlas.sqlite`.
- Creator generates carousel copy, reel/short scripts, static-post briefs and X threads.
- Visual Studio connects to local ComfyUI, discovers installed checkpoints, detects SDXL checkpoints and selects SDXL-specific conditioning, dimensions and sampling, tracks completion and saves PNGs locally.
- Generated image files are stored in `data/media/images`; the database stores their metadata.
- Health/status endpoints check Ollama and ComfyUI independently.

## Local setup (Apple Silicon Mac)
1. Install Ollama from [ollama.com/download](https://ollama.com/download) and open the app.
2. In Terminal, run `ollama pull qwen3.5:4b`.
3. Install ComfyUI Desktop from [comfy.org/download](https://www.comfy.org/download) and open its local app.
4. Install a compatible Stable Diffusion checkpoint in ComfyUI's `models/checkpoints` folder. For a 16 GB Mac, begin with a modest SD 1.5 checkpoint instead of a large workflow.
5. Install Node.js 20.9 or newer.
6. Copy `.env.example` to `.env.local`.
7. Run `npm install` and `npm run dev`.
8. Open http://127.0.0.1:3000.

Default local settings:
```env
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3.5:4b
OLLAMA_KEEP_ALIVE=10m
COMFYUI_BASE_URL=http://127.0.0.1:8188
ATLAS_DATA_DIR=./data
```

No OpenAI key, hosted AI service, Supabase project, Redis service, image API or paid cloud database is required for the local workflow.

## Visual Studio
ATLAS automatically probes local ComfyUI on ports 8188, 8000, 8001 and 8189 (or uses your explicit COMFYUI_BASE_URL). ComfyUI must be open with a local build showing Running, and at least one compatible checkpoint must be installed. ATLAS uses ComfyUI's local HTTP API to submit a standard checkpoint-based text-to-image workflow and poll its history. The generated image is copied into `data/media/images` and served through an ATLAS local route.

Supported starting aspect ratios: square, 4:5 portrait, 9:16 story and landscape. One image is generated per job. SD 1.5 uses a smaller profile; SDXL uses a conservative 16 GB Apple Silicon profile with SDXL conditioning, 28–32 steps and DPM++ 2M Karras. Actual speed and memory use depend on the selected checkpoint. Generation speed depends on model, resolution, memory pressure and thermal state.

## Local persistence
ATLAS creates `data/atlas.sqlite` automatically. Research, drafts, image jobs and generated-asset metadata stay in this SQLite database. Generated files are stored below `data/media/images`. The entire `data/` folder is excluded from Git because it contains private content. Back it up yourself if you want to retain your workspace.

## Video and audio production
- FFmpeg is the planned local video assembly tool.
- Whisper can run locally for transcription and subtitles.
- ComfyUI supports additional image, video and audio workflows, but model requirements vary significantly.
- Cloud rendering and hosted creative services are not part of the strict ₹0 plan.

## Publishing boundaries
- Strict zero-cost mode exports assets, captions and checklists for manual publishing.
- Instagram's official publishing API requires an eligible professional account and media hosted at a public URL at publish time.
- YouTube Data API has a default free quota, but OAuth, project setup and quota policies apply.
- Meta/Facebook publishing requires the correct Page/app permissions.
- X API is pay-per-use; ATLAS keeps X publishing manual under the ₹0 plan.

See [docs/zero-rupee-production-plan.md](docs/zero-rupee-production-plan.md) and [docs/launch-checklist.md](docs/launch-checklist.md).

## Development checks
```bash
npm run lint
npm run type-check
npm run build
```

Never commit `.env.local`, API keys, OAuth secrets, refresh tokens, local databases, models or generated media.
