# ATLAS AI — Personal Content Operating System

ATLAS is a personal AI content command center for researching, planning, producing and distributing content across Instagram, YouTube, Facebook and X.

## What works now
- Responsive Next.js command-center dashboard.
- Scout on-demand research route using the OpenAI Responses API and hosted web search.
- Source-link extraction and copyable research briefs.
- Health endpoint that reports whether server integrations are configured.
- Initial Supabase migration for workspaces, research, content, publication jobs and metrics.

The dashboard clearly marks future agents and disconnected platforms. It does not pretend that publishing, analytics, authentication or video rendering are already active.

## Stack
- Next.js App Router, React and TypeScript.
- OpenAI Responses API for Scout.
- Supabase Postgres/Auth/Storage (database foundation included; auth integration is a later milestone).
- Planned Redis/BullMQ workers for media rendering, scheduling, publishing and analytics.
- FFmpeg planned for automated video assembly.

## Local setup
1. Install Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local`.
3. Add an OpenAI API key to `OPENAI_API_KEY`. Keep it server-side; never use a `NEXT_PUBLIC_` prefix.
4. Run `npm install`.
5. Run `npm run dev` and open http://localhost:3000.

Optional model override: `OPENAI_MODEL` (defaults to `gpt-6.3-astra`).

## Scout
Open the dashboard's **Scout research desk**, enter a niche and target audience, and select **Run Scout**. The server route `POST /api/research` calls the Responses API with `web_search`, then returns the research brief and extracted source citations. If `OPENAI_API_KEY` is missing, Scout responds with a configuration message instead of using mock data.

## Database
Apply `supabase/migrations/0001_initial_schema.sql` to a Supabase project when ready. The schema includes owner-scoped RLS policies. Authentication/session enforcement and persistence code are not yet wired into the application, so do not treat the database schema alone as a completed secure user workflow.

## Roadmap
See [docs/roadmap.md](docs/roadmap.md) and [docs/architecture.md](docs/architecture.md).

## Security and autonomy
The intended product is autonomous, but unattended publishing must not be enabled until official API OAuth, provider-specific permission checks, rate limits, idempotency, bounded retries, audit logs, account limits and a global pause switch are implemented. OAuth refresh tokens must be encrypted at rest. Do not scrape private data, bypass platform restrictions, fabricate evidence or send unsolicited bulk DMs.

Never commit `.env.local`, API keys, Supabase service-role keys, OAuth secrets, refresh tokens or user exports.