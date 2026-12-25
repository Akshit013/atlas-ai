# ATLAS AI roadmap

## Milestone 1 — local-first foundation
- [x] Next.js command-center dashboard
- [x] Local Ollama provider on loopback
- [x] Scout source discovery via free public GDELT and Google News RSS endpoints
- [x] Scout brief generation using local inference
- [x] Local SQLite persistence for research runs and content drafts
- [x] Creator workbench for carousel, reel, static post and X thread copy
- [x] Health endpoint reports local Ollama/model availability
- [ ] Verify the local model and content generation on the owner's M4 Mac

## Milestone 2 — local production pipeline
- [ ] Strategist: rank source-backed topics and create a weekly content calendar
- [ ] ComfyUI local integration for still-image generation
- [ ] FFmpeg templates for reels, shorts, captions and brand overlays
- [ ] Local Whisper transcription and subtitle generation
- [ ] Export a complete platform package (media, caption, hashtags, source notes)
- [ ] Local background worker and scheduled jobs that run while the Mac is awake

## Milestone 3 — zero-cost publishing workflow
- [ ] Manual publish/export checklist for Instagram, Facebook, YouTube and X
- [ ] YouTube Data API OAuth uploader within free default quota, if eligible
- [ ] Meta Page and Instagram Professional API connectors, only after eligibility/permission and media URL constraints are met
- [ ] X export-only mode unless the owner opts into paid API calls

## Milestone 4 — learning and safe autonomy
- [ ] Local analytics import and performance dashboard
- [ ] Topic/format learning from verified performance data
- [ ] Quiet hours, local resource limits, action log and emergency pause
- [ ] Rights, fact-check and platform-policy gates before any publication

## Permanent zero-cost guardrails
- Default to local Ollama inference; never silently fall back to a paid cloud model.
- Store research, drafts and media locally by default.
- Do not invoke paid APIs in strict-zero mode.
- Public research endpoints need internet access and can have rate limits or outages.
- Source metadata/snippets are not equivalent to reading full articles; verify claims at original sources.
- Official platform access, OAuth, quotas and publishing capabilities must be verified before automation.
- Local scheduled jobs stop when the Mac is asleep, shut down, offline or the worker is not running.
