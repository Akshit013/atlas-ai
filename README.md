# ATLAS AI — Personal Content Operating System

A personal multi-platform AI content operator. This repository starts with a Next.js command center, Supabase data model, and Scout on-demand web research.

## Product scope
- Research topics and evidence from permitted web sources.
- Turn research into briefs, scripts, captions, carousels and short-video plans.
- Generate creative assets and render video through a background worker (FFmpeg).
- Schedule and publish to Instagram, YouTube, Facebook and X where official APIs and account permissions allow.
- Collect available analytics and use performance to improve recommendations.

## Architecture
- Next.js App Router dashboard and server API routes.
- OpenAI Responses API with web search for Scout research.
- Supabase Postgres, Auth and Storage (schema foundation included).
- Planned Redis/BullMQ workers for research, rendering, publishing and analytics.
- Platform-specific OAuth and publishing adapters using official APIs.

## Local setup
1. Install Node.js 20.9+.
2. Copy `.env.example` to `.env.local` and configure credentials.
3. Run `npm install` and `npm run dev`.
4. Open http://localhost:3000.

## Scout live research
Add `OPENAI_API_KEY` to `.env.local`; optionally set `OPENAI_MODEL` (defaults to `gpt-4.1`). Use **Scout · Live research** in the dashboard to enter a niche or topic. The server route `POST /api/research` calls the OpenAI Responses API with web search. The key stays server-side; never use a `NEXT_PUBLIC_` prefix or commit `.env.local`.

Research is currently on-demand. Scheduled autonomy, persistence, content production and publishing adapters remain roadmap items.

## Safety and reliability
Use official APIs and respect account permissions, rate limits and platform rules. Keep credentials server-side and encrypt OAuth refresh tokens at rest. Implement idempotent publishing jobs, bounded retries, append-only audit logs, account-level limits and a global pause switch before unattended publishing. Never fabricate sources or engagement metrics, scrape private data, bypass platform restrictions, or send unsolicited bulk DMs.

## Development
See `docs/architecture.md`, `docs/roadmap.md` and `CONTRIBUTING.md`.