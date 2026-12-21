# ATLAS AI architecture

## Local-first runtime

```text
Browser
  -> Next.js application
       -> Dashboard and task APIs
       -> Scout research endpoint
            -> GDELT DOC public article-search API (no API key)
            -> Google News RSS fallback (no API key)
            -> local Ollama provider on 127.0.0.1:11434
                 -> Qwen 3.5 4B by default
       -> Supabase Auth / Postgres / Storage (planned)
       -> Redis + BullMQ workers (planned)
            -> local research, media render, publish and analytics jobs
```

## Local inference provider
- ATLAS calls Ollama's local `POST /api/chat` endpoint with streaming disabled.
- Model is configured by `OLLAMA_MODEL` (default `qwen3.5:4b`).
- Ollama base URL defaults to `http://127.0.0.1:11434` and is restricted to loopback hosts.
- No cloud fallback is implemented. If Ollama is offline or the model is missing, the API returns a setup error.
- The Ollama health endpoint checks `/api/tags` and reports whether the configured model is installed.

## Scout workflow
1. Validate topic, target audience and requested platforms.
2. Search GDELT for recent public article metadata.
3. Use Google News RSS as a no-key fallback/additional source set.
4. Deduplicate and date-sort source records.
5. Pass only collected titles, publisher domains, dates, URLs and RSS snippets to the local model.
6. The local model produces source-ID references, content angles, platform adaptations and a fact-check checklist.
7. Display source links separately so the creator can inspect the original pages.

Important evidence limitation: article-search metadata and RSS descriptions are not equivalent to reading the full articles. Scout prompts the model to describe this limitation and avoid unsupported factual claims.

## Future end-to-end workflow
1. Define niche, target audience, voice, cadence and exclusions.
2. Scout finds recent public topics and records source evidence.
3. Strategist scores ideas by relevance, freshness, evidence quality and format fit.
4. Writer creates hooks, scripts, captions, CTAs and platform variants using local inference.
5. Creator generates media locally where the Mac's hardware allows, and stores assets.
6. QA checks claims, rights, dimensions, duplication and platform constraints.
7. Publisher dispatches idempotent jobs to supported official platform APIs.
8. Analyst ingests available metrics and informs future recommendations.

## Platform boundaries
- Instagram and Facebook: Meta publishing APIs require supported account types, permissions and app review where applicable.
- YouTube: Data API OAuth scopes, quota and upload processing rules apply.
- X: posting and analytics depend on current API access tier and scopes.
- No private competitor metrics or unrestricted access to trending/reel data is assumed.
- Do not scrape private data, bypass API controls or automate unsolicited bulk DMs.

## Operational controls
Credentials stay server-side; refresh tokens must be encrypted at rest. Every publish job needs an idempotency key, bounded retries, provider response logging and a user-visible audit trail. Autopilot has per-account limits, quiet hours, a kill switch and hard stops for rights/safety/policy failures.
