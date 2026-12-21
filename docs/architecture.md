# ATLAS AI architecture

## Runtime

```text
Browser
  -> Next.js application
       -> Dashboard and task APIs
       -> OpenAI Responses API
            -> Scout: web research and evidence collection
            -> Strategist: topic ranking and planning (planned)
            -> Writer: scripts/captions/carousels (planned)
            -> Creator: media generation/rendering (planned)
            -> QA: factual, rights and platform checks (planned)
            -> Publisher: platform adapters (planned)
            -> Analyst: metrics and feedback (planned)
       -> Supabase Auth / Postgres / Storage (planned)
       -> Redis + BullMQ workers (planned)
            -> research, render, publish and analytics jobs
```

## Scout workflow (first executable agent)
1. Validate topic and optional audience/platform inputs on the server.
2. Ask the Responses API to research the topic using the hosted web-search tool.
3. Return an executive brief, current developments, ranked content angles, platform adaptation and fact-check notes.
4. Extract source URLs and titles from web-search citation annotations.
5. Render citations as links in the dashboard.

## Future end-to-end workflow
1. Define niche, target audience, voice, cadence and exclusions.
2. Scout finds recent, credible topics and records source evidence.
3. Strategist scores ideas by relevance, freshness, evidence quality and format fit.
4. Writer creates structured hooks, scripts, captions, CTAs and platform variants.
5. Creator generates media and stores assets.
6. QA checks claims, rights, dimensions, duplication and platform constraints.
7. Publisher dispatches idempotent jobs to supported platform APIs.
8. Analyst ingests available metrics and informs future recommendations.

## Platform boundaries
- Instagram and Facebook: Meta publishing APIs require supported account types, permissions and app review where applicable.
- YouTube: Data API OAuth scopes, quota and upload processing rules apply.
- X: posting and analytics depend on current API access tier and scopes.
- No private competitor metrics or unrestricted access to trending/reel data is assumed.
- Do not scrape private data, bypass API controls or automate unsolicited bulk DMs.

## Operational controls
Credentials stay server-side; refresh tokens must be encrypted at rest. Every publish job needs an idempotency key, bounded retries, provider response logging and a user-visible audit trail. Autopilot has per-account limits, quiet hours, budget limits, a kill switch and hard stops for rights/safety/policy failures.
