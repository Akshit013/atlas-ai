# ATLAS AI — Personal Content Operating System

ATLAS is a local-first personal AI content workstation for researching, planning, producing and preparing content for Instagram, YouTube, Facebook and X.

## Current local features
- Responsive Next.js command-center dashboard.
- Local Ollama provider (default `qwen3.5:4b`); no paid model fallback.
- Scout searches public article metadata through GDELT and Google News RSS, then creates a source-linked research brief locally.
- Research runs and Writer drafts persist in a local SQLite database at `data/atlas.sqlite`.
- Creator workbench generates carousel copy, reel/short scripts, static-post briefs and X threads.
- Health endpoint checks Ollama and configured model availability.
- Generated data stays on the Mac unless the owner deliberately exports it.

## Local setup (Apple Silicon Mac)
1. Install Ollama from [ollama.com/download](https://ollama.com/download) and open the app.
2. In Terminal, run `ollama pull qwen3.5:4b`.
3. Install Node.js 20.9 or newer.
4. Pull the repository, then copy `.env.example` to `.env.local`.
5. Run `npm install` and `npm run dev`.
6. Open http://localhost:3000.

Default settings:
```env
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3.5:4b
OLLAMA_KEEP_ALIVE=10m
ATLAS_DATA_DIR=./data
```

No OpenAI key, hosted AI service, Supabase project, Redis service or paid cloud database is required for the current local workflow.

## Local persistence
ATLAS creates `data/atlas.sqlite` automatically when research or content is first saved. The `data/` folder is intentionally excluded from Git because it contains private research and generated content. Back up this folder yourself if you want to preserve your workspace.

## Image and video production
- ComfyUI local mode is the planned local image-generation engine. Its local Apple Silicon build is free; model weights are separate downloads and require disk/memory.
- FFmpeg is the local video assembly tool.
- Whisper can be used locally for transcription and subtitles.
- Cloud rendering and hosted creative services are not part of the ₹0 plan.

## Publishing boundaries
- The strict zero-cost mode exports publish-ready assets, captions and checklists.
- Instagram's official publishing API requires an eligible professional account and media hosted at a public URL at publish time; local files alone do not satisfy that media URL requirement.
- YouTube Data API has a default free quota, but OAuth, project setup, quota and policy requirements apply.
- Meta/Facebook publishing requires the correct account and app permissions.
- X API is pay-per-use; ATLAS keeps X publishing manual under the ₹0 plan.

See [docs/zero-rupee-production-plan.md](docs/zero-rupee-production-plan.md) for the full operating plan, constraints and cost guardrails.

## Development checks
```bash
npm run lint
npm run type-check
npm run build
```

Never commit `.env.local`, API keys, OAuth secrets, refresh tokens, local databases or user media.
