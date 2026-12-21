# Development notes

## Local checks

```bash
npm install
npm run lint
npm run type-check
npm run build
```

## Current integration boundary

Scout performs on-demand, source-linked research when `OPENAI_API_KEY` is configured. Supabase migration is a schema foundation; authentication/session enforcement and persistence must be completed before the application stores private workspace data. Platform publishing is not implemented until each provider OAuth flow, scopes, callback validation, secure token storage, API adapter, retry behavior and audit records are implemented and tested.

Never commit `.env.local`, API keys, service-role keys, OAuth secrets, refresh tokens or user exports.
