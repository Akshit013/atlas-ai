# ATLAS AI roadmap

## Milestone 1 — foundation
- [x] Next.js command-center dashboard
- [x] Server-side Scout research endpoint using OpenAI Responses API web search
- [x] Initial Supabase schema and health check
- [ ] Local build, lint and type-check verification

## Milestone 2 — authenticated workspace and persistence
- [ ] Supabase Auth and server-side session enforcement
- [ ] Workspace bootstrap and owner-scoped data access
- [ ] Persist research runs, citations, ideas and agent events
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
- [ ] Autopilot limits, quiet hours, spending limits and emergency pause

## Safety and reliability
- Keep all secrets server-side and encrypt refresh tokens at rest.
- Use official platform APIs and respect permissions, rate limits and content rules.
- Never fabricate sources, citations or engagement metrics.
- Keep a global pause switch and append-only action log.
- Autonomous publishing must stop on failed rights, safety or platform-policy checks.
