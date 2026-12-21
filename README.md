# ATLAS AI — Personal Content Operating System

ATLAS is a local-first personal AI content command center for researching, planning, producing and distributing content across Instagram, YouTube, Facebook and X.

## What works now
- Responsive Next.js command-center dashboard.
- Scout research using free public GDELT and Google News RSS discovery endpoints.
- Local answer generation through Ollama running on your Mac.
- Source links, date-aware discovery metadata and a copyable Scout brief.
- Health endpoint that checks Ollama connectivity and whether the configured model is installed.
- Initial Supabase migration for workspaces, research, content, publication jobs and metrics.

The dashboard marks future agents and disconnected platforms as planned. Publishing, analytics, authentication and video rendering are not yet active.

## Local AI stack
- Ollama local runtime at `http://127.0.0.1:11434`.
- Default model: `qwen3.5:4b` (configurable with `OLLAMA_MODEL`).
- No OpenAI API key, cloud model or paid inference endpoint is required.
- Scout uses free public news discovery endpoints; internet access is still required to discover current sources. Those public services can have rate limits or outages.

## Install Ollama on macOS
1. Install Ollama from [ollama.com/download](https://ollama.com/download).
2. Open the Ollama app so its local server is running.
3. In Terminal, download the recommended model:
   ```bash
   ollama pull qwen3.5:4b
   ```
4. Confirm it is available:
   ```bash
   ollama list
   curl http://127.0.0.1:11434/api/tags
   ```

For a Mac with 16 GB unified memory, start with the 4B model. A larger model can be tested later if memory usage and response speed are comfortable.

## Run ATLAS
1. Install Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local`.
3. Keep the default local settings or set `OLLAMA_MODEL` to a model already installed in Ollama.
4. Run:
   ```bash
   npm install
   npm run dev
   ```
5. Open http://localhost:3000.

No API key is required. ATLAS does not silently fall back to a paid cloud provider. If Ollama is offline or the selected model is missing, Scout returns a setup message.

## Scout research limitations
Scout searches public article metadata through GDELT and Google News RSS, then asks the local model to analyze titles, publishers, dates and available feed snippets. This discovery layer is not equivalent to reading every full article. Scout is instructed to label this limitation, cite only supplied source IDs, and flag claims that need verification before publishing.

## Database
Apply `supabase/migrations/0001_initial_schema.sql` to a Supabase project when ready. Authentication/session enforcement and persistence code are not yet wired into the application; the SQL schema alone is not a completed secure user workflow.

## Roadmap
See [docs/roadmap.md](docs/roadmap.md), [docs/architecture.md](docs/architecture.md) and [docs/launch-checklist.md](docs/launch-checklist.md).

## Security and autonomy
The intended product is autonomous, but unattended publishing must not be enabled until official platform OAuth, provider-specific permission checks, rate limits, idempotency, bounded retries, audit logs, account limits and a global pause switch are implemented. OAuth refresh tokens must be encrypted at rest. Do not scrape private data, bypass platform restrictions, fabricate sources or engagement metrics, or send unsolicited bulk DMs.

Never commit `.env.local`, API keys, Supabase service-role keys, OAuth secrets, refresh tokens or user exports.
