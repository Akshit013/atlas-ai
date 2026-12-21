# ATLAS AI roadmap

## Milestone 1 — local-first foundation
- [x] Next.js command-center dashboard
- [x] Local Ollama provider on loopback
- [x] Scout source discovery via free public GDELT and Google News RSS endpoints
- [x] Scout brief generation using local inference
- [x] Health endpoint reports local Ollama/model availability
- [ ] Verify local model setup on the owner's M4 Mac

## Milestone 2 — authenticated workspace and persistence
- [ ] Supabase Auth and server-side session enforcement
- [ ] Workspace bootstrap and owner-scoped data access
- [ ] Persist research runs, source records, ideas and agent events
- [ ] Structured outputs and research quality checks

## Milestone 3 — content planning and production
- [ ] Strategist: topic ranking and content calendar
- [ ] Writer: scripts, captions, carousel copy and platform variants
- [ ] Creator: image assets, voiceovers, subtitles and video rendering
- [ ] FFmpeg worker with reusable templates

## Milestone 4 — publishing integrations
- [ ] OAuth for Meta, YouTube and X
- [ ] Official API adapters and account capability checks
- [ ] Scheduling, idempotency, bounded retries and audit log

## Milestone 5 — analytics and autonomy
- [ ] Platform analytics ingestion
- [ ] Learning from post/topic/format performance
- [ ] Scheduled research and production jobs
- [ ] Autopilot limits, quiet hours, local resource limits and emergency pause

## Local-first operating principles
- Default to local Ollama inference; never silently fall back to a paid cloud model.
- Public source discovery can use free endpoints, but these require internet access and may have rate limits or outages.
- Research briefs must distinguish source metadata/snippets from claims verified by reading the full article.
- Keep API credentials server-side and encrypt refresh tokens at rest.
- Use official platform APIs and respect permissions, rate limits and content rules.
- Never fabricate sources, citations or engagement metrics.
- Keep a global pause switch and append-only action log.
