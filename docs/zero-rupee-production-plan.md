# ATLAS zero-rupee production plan

## Goal
Run ATLAS as a private content-production workstation on the owner's M4 MacBook Air (16 GB unified memory). The target cash cost is ₹0/month for AI inference, research analysis, drafting, local media processing, database and dashboard.

This is a local workstation plan, not a promise of free public cloud hosting or unlimited third-party publishing APIs.

## Local production stack

| Job | Tool | Where it runs | Cash cost target |
|---|---|---|---|
| AI model runtime | Ollama | Mac, loopback only | ₹0 |
| Text and research analysis | Qwen 3.5 4B | Mac | ₹0 |
| Source discovery | GDELT + Google News RSS | Public internet endpoints | ₹0 currently; limits/outages possible |
| App/dashboard | Next.js | Mac | ₹0 |
| Draft and research history | SQLite | Local `data/atlas.sqlite` | ₹0 |
| Image generation | ComfyUI local build | Mac | ₹0 software; model downloads/storage needed |
| Video assembly | FFmpeg | Mac | ₹0 |
| Transcription/subtitles | Whisper local implementation | Mac | ₹0 software; CPU/GPU time required |
| Workflow scheduling | Local Node worker + SQLite | Mac | ₹0 |
| Publishing package/export | Markdown, PNG/JPG, MP4 files | Local disk | ₹0 |
| Hosted AI/database/rendering | Not used | — | ₹0 |

## M4 16 GB operating profile

ATLAS detects SDXL-family checkpoint names and switches to SDXL-specific CLIP conditioning and larger M4-conscious dimensions. The starting SDXL sampler profile is DPM++ 2M Karras, 32 steps and CFG 5.0. Juggernaut XL v9 is a photorealism-oriented candidate with a 7.11 GB checkpoint; check available disk before downloading it. A 16 GB unified-memory Mac may still be slow or memory-constrained with SDXL, so start with the conservative ATLAS profile and reduce size if ComfyUI reports memory pressure.


Start with `qwen3.5:4b`. The Ollama library lists the Q4_K_M build at roughly 3.3 GB; actual memory use also includes runtime/context and macOS. Do not load several large models at once. Start with an 8K context, close other heavy apps during rendering, and begin image generation with modest resolutions/workflows. Keep media projects and model files on disk with enough free space.

Install:
```bash
# Install Ollama for macOS from https://ollama.com/download
ollama pull qwen3.5:4b
ollama list
```

ComfyUI's local desktop build supports Apple Silicon; use its local mode rather than Comfy Cloud. Models are separate downloads and can consume substantial disk and memory. FFmpeg and Whisper also run locally.

## What ATLAS currently does locally
- Scout discovers public article metadata using GDELT and Google News RSS.
- Scout summarizes the supplied source metadata with the local Ollama model and labels the evidence limitation.
- Research results and citations are stored in local SQLite.
- Creator generates carousel copy, short-video scripts, static-post briefs and X threads with Ollama.
- Drafts are stored in local SQLite and can be copied from the dashboard.
- Ollama connectivity and model presence appear in the dashboard status.

The current source discovery layer does not fetch and read every linked article in full. The model receives titles, publisher/domain, dates, URLs and any available RSS snippets. Open linked sources and fact-check important claims before publishing.

## Publishing reality under a strict ₹0 budget

### Instagram
The official Instagram publishing API is for eligible professional (Business/Creator) accounts. Meta's publishing flow requires the media to be reachable at a public URL when Meta fetches it. A file that exists only on the Mac is not such a URL. Therefore strict local-only mode creates publish-ready assets and captions for manual upload. Automatic API publishing can be added only when the account is eligible and a safe public HTTPS media-delivery route is available; this may add hosting, tunnel or operational constraints.

### Facebook
Publishing to Pages can use official Meta APIs with the right Page/app permissions. The app must be configured and authorized. For strict ₹0/local mode, export the ready assets first; enable API posting only after validating the supported upload method and account permissions.

### YouTube
The YouTube Data API provides a default daily quota, including a dedicated video-upload bucket. OAuth consent, project configuration and applicable API policies still apply. ATLAS can later upload the local MP4 directly using the official API and remain within the free quota; quota approval or policy restrictions may still affect the workflow.

### X
Current official X API write requests are pay-per-use. Strict ₹0 mode does not call the X API. ATLAS creates a ready-to-post thread and exports it for manual publishing.

## ₹0 publishing mode
1. Scout researches and saves the source-linked brief.
2. Strategist/Writer creates a content package.
3. Creator prepares local images/video/voice/subtitles.
4. QA checks sources, rights, claims, aspect ratio and platform formatting.
5. ATLAS exports files, captions, hashtags and a posting checklist.
6. The user manually publishes where an official API path would require paid hosting, API fees or extra approvals.
7. Analytics can be imported manually until permitted free API access is configured.

## Local autonomy and availability
A local worker can run schedules while the Mac is awake and the worker process is running. Jobs pause when the Mac is shut down, asleep, offline or the app is stopped. This avoids recurring cloud compute bills but is not 24/7 hosted automation.

## Cost guardrails
- No paid cloud fallback. If Ollama is unavailable, stop the task and show a setup error.
- No paid API calls from the default zero-cost workflow.
- No paid public hosting or media CDN in strict-zero mode.
- Keep X publishing manual.
- Keep Instagram publishing manual until media-hosting constraints are solved without cost.
- Check provider policies and quotas before enabling any connector.
- Include storage, internet and electricity in the user's own infrastructure costs; ₹0 means no added software/API subscription bill.
