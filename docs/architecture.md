# ATLAS AI architecture

## Strict-zero local runtime

```text
Browser
  -> Next.js on the Mac
       -> Dashboard and APIs
       -> Scout
            -> GDELT public article metadata
            -> Google News RSS
            -> Ollama local model on 127.0.0.1:11434
       -> Writer / Strategist (local Ollama)
       -> SQLite at data/atlas.sqlite
       -> Local media folders (planned)
       -> ComfyUI local image generation (planned)
       -> FFmpeg local video assembly (planned)
       -> Whisper local transcription (planned)
       -> Local worker/scheduler (planned)
       -> Export packages for manual publishing
```

## Local AI provider
- Ollama's local `POST /api/chat` endpoint is used with streaming disabled.
- Model defaults to `qwen3.5:4b` and is configurable through `OLLAMA_MODEL`.
- Base URL defaults to `http://127.0.0.1:11434` and is restricted to loopback hosts.
- No cloud fallback is implemented.
- Health checks `/api/tags` to verify Ollama and model availability.

## Local persistence
- better-sqlite3 creates `data/atlas.sqlite` automatically.
- Research results and source metadata are kept in the local database.
- Generated content drafts are kept in the local database.
- The data folder is gitignored and should be backed up by the owner.
- No hosted DB, Redis or remote storage is needed for current features.

## Scout workflow
1. Validate topic, audience and platforms.
2. Query GDELT public article metadata.
3. Use Google News RSS as a no-key fallback/additional source set.
4. Deduplicate and date-sort source records.
5. Pass titles, publisher domains, dates, URLs and available RSS snippets to Ollama.
6. Generate a source-ID-referenced brief, content angles and fact-check checklist.
7. Save the brief and sources to local SQLite.

Search metadata and RSS snippets are not equivalent to reading full articles. The model must disclose this limitation and avoid unsupported factual claims.

## Creator workflow
1. Validate the topic, platform and format.
2. Ask local Ollama to produce a carousel, short-video script, static-post brief or X thread.
3. Store the draft in SQLite.
4. Future local ComfyUI/FFmpeg/Whisper workers produce media and attach assets to the draft.
5. Export the platform package locally.

## Strict-zero publishing design
- Instagram: manual upload by default because Meta must fetch media from a public URL; local-only disk paths do not satisfy this. Only add official API publishing after eligibility, permissions and a zero-cost public HTTPS media-delivery path are confirmed.
- Facebook: official Page API may be available with eligible permissions; use manual export in the initial strict-zero mode.
- YouTube: optional official Data API uploader can use free daily quota and direct local upload, subject to OAuth and project requirements.
- X: export thread text; no X API call in strict-zero mode because API writes are paid.
- No browser automation that bypasses platform controls or uses personal session cookies.

## Local scheduling
A local worker can process jobs while the Mac is awake, connected and running. It does not offer always-on cloud availability and must not imply jobs run while the Mac is off or asleep.

## Operational controls
- No paid cloud fallback.
- Local API endpoints bind to loopback by default.
- Keep secrets server-side and local DB/media private.
- Publishing jobs require idempotency keys, bounded retries and audit logs.
- Include per-account limits, quiet hours, resource limits and an emergency pause.
- Require rights, fact and platform-policy checks before publication.
