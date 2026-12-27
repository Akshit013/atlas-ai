# ATLAS AI architecture

## Strict-zero local runtime

```text
Browser
  -> Next.js on the Mac (127.0.0.1:3000)
       -> Scout
            -> GDELT + Google News RSS
            -> Ollama local model (127.0.0.1:11434)
       -> Writer / Strategist (local Ollama)
       -> Visual Studio
            -> ComfyUI local API (127.0.0.1:8188)
            -> checkpoint discovery via /object_info/CheckpointLoaderSimple
            -> workflow submission via /prompt
            -> job polling via /history/{prompt_id}
            -> image retrieval via /view
       -> SQLite at data/atlas.sqlite
       -> local PNG assets at data/media/images
       -> FFmpeg / Whisper / local scheduler (planned)
       -> export packages for manual publishing
```

## Local AI provider
- Ollama's local `POST /api/chat` endpoint is used with streaming disabled.
- Model defaults to `qwen3.5:4b` and is configurable through `OLLAMA_MODEL`.
- Base URL defaults to `http://127.0.0.1:11434` and is restricted to loopback hosts.
- No cloud fallback is implemented.

## Visual generation provider
- ComfyUI base URL defaults to local loopback and is restricted to loopback hosts. ATLAS probes ports 8188, 8000, 8001 and 8189 unless COMFYUI_BASE_URL explicitly supplies a custom port.
- ATLAS discovers checkpoint names from the ComfyUI object-info route.
- It builds a standard CheckpointLoaderSimple, CLIPTextEncode, EmptyLatentImage, KSampler, VAEDecode and SaveImage workflow.
- Jobs are submitted using `POST /prompt` and tracked using `GET /history/{prompt_id}`.
- Generated images are retrieved using `GET /view`, then copied to `data/media/images`.
- Asset metadata and job status are stored in local SQLite.
- Workflow construction detects SDXL checkpoints by filename and switches to CLIPTextEncodeSDXL conditioning, larger M4-conscious dimensions, DPM++ 2M Karras and CFG 5.0 at 32 steps. Standard SD 1.5 checkpoints use the standard CLIP encoder and smaller dimensions. Actual rendering speed and memory use depend on the checkpoint and available unified memory.
- The API route returns status and error details when ComfyUI is offline or no checkpoint is installed. It never falls back to a paid cloud image service.

## Local persistence
- better-sqlite3 creates `data/atlas.sqlite` automatically.
- Research results, content drafts, visual jobs and visual-asset metadata are kept locally.
- Generated media is stored below `data/media/images`.
- The data folder is gitignored and should be backed up by the owner.

## Scout workflow
1. Query GDELT public article metadata and Google News RSS concurrently.
2. Deduplicate and date-sort source records.
3. Pass titles, publisher domains, dates, URLs and available RSS snippets to Ollama.
4. Generate a source-ID-referenced brief, content angles and fact-check checklist.
5. Save the brief and sources to local SQLite.

Search metadata and RSS snippets are not equivalent to reading full articles.

## Creator workflow
1. Ask local Ollama for a carousel, short-video script, static-post brief or X thread.
2. Store the draft in SQLite.
3. Send an image prompt to ComfyUI using a checkpoint-based graph.
4. Save image outputs locally and show them in the ATLAS visual gallery.
5. Planned: build videos with FFmpeg and local Whisper, then package assets and copy for upload.

## Strict-zero publishing design
- Instagram: manual upload by default because Meta must fetch media from a public URL; local-only disk paths do not satisfy this.
- Facebook: use manual export in the initial strict-zero mode.
- YouTube: optional official Data API uploader may use free daily quota, subject to OAuth and project requirements.
- X: export thread text; no X API call in strict-zero mode because API writes are paid.

## Local scheduling
A local worker can process jobs while the Mac is awake, connected and running. It does not offer always-on cloud availability.

## Operational controls
- No paid cloud fallback.
- Local API endpoints bind to loopback by default.
- Keep secrets, SQLite data and generated media local.
- Publishing jobs will require idempotency keys, bounded retries and audit logs.
- Add account limits, quiet hours, resource limits and emergency pause before unattended publishing.
- Require rights, fact and platform-policy checks before publication.
