# ATLAS AI roadmap

## Milestone 1 — local-first foundation
- [x] Next.js command-center dashboard
- [x] Local Ollama provider on loopback
- [x] Scout source discovery via free public GDELT and Google News RSS endpoints
- [x] Scout brief generation using local inference
- [x] Local SQLite persistence for research runs and content drafts
- [x] Creator workbench for carousel, reel, static post and X thread copy
- [x] Health endpoint reports local Ollama/model availability

## Milestone 2 — local visual production
- [x] ComfyUI local API client with loopback-only connection
- [x] Checkpoint discovery and ComfyUI availability check
- [x] Text-to-image workflow submission
- [x] Job polling and image retrieval
- [x] Save generated PNG files in local media storage
- [x] Visual Studio dashboard with prompt, ratio, checkpoint and image gallery
- [ ] Install ComfyUI and a compatible checkpoint on the owner's M4 Mac
- [ ] Verify one real image-generation job on the owner's machine

## Milestone 3 — local video production
- [ ] FFmpeg templates for Reels and Shorts
- [ ] Local Whisper transcription and subtitle generation
- [ ] Voiceover generation using a local text-to-speech engine
- [ ] Brand overlays, intro/outro and audio mixing
- [ ] Export a complete platform package (media, caption, hashtags, source notes)

## Milestone 4 — scheduling and zero-cost publishing
- [ ] Local background worker and scheduled jobs that run while the Mac is awake
- [ ] Manual publish/export checklist for Instagram, Facebook, YouTube and X
- [ ] YouTube Data API OAuth uploader within free default quota, if eligible
- [ ] Meta Page and Instagram Professional API connectors only after eligibility, permissions and media URL constraints are met
- [ ] X export-only mode unless the owner opts into paid API calls

## Milestone 5 — learning and safe autonomy
- [ ] Local analytics import and performance dashboard
- [ ] Topic/format learning from verified performance data
- [ ] Quiet hours, local resource limits, action log and emergency pause
- [ ] Rights, fact-check and platform-policy gates before publication

## Permanent zero-cost guardrails
- Default to local Ollama and local ComfyUI; no paid cloud fallback.
- Store research, drafts and media locally by default.
- Do not invoke paid APIs in strict-zero mode.
- Public research endpoints need internet access and may have rate limits or outages.
- Source metadata/snippets are not equivalent to reading full articles; verify claims at original sources.
- Official platform access, OAuth, quotas and publishing capabilities must be verified before automation.
- Local jobs stop when the Mac is asleep, shut down, offline or the worker is not running.
