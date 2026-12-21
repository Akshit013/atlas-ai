# Launch checklist

## Before sharing a deployed URL
- [ ] Configure a private deployment or complete authentication first.
- [ ] Add `OPENAI_API_KEY` as a server-only environment variable.
- [ ] Confirm the selected OpenAI model is enabled for the API project.
- [ ] Apply the Supabase migration and test row-level security with separate users.
- [ ] Implement login, session checks and owner-scoped server queries.
- [ ] Add persistent rate limiting and request quotas to the research endpoint.
- [ ] Add monitoring, error reporting and an emergency disable switch.

## Before enabling autonomous publishing
- [ ] Complete provider OAuth and token refresh handling.
- [ ] Store refresh tokens in an encrypted server-side vault.
- [ ] Verify supported account type, app permissions and publishing capabilities for each connected account.
- [ ] Add account-level posting limits, quiet hours and spending ceilings.
- [ ] Add content rights and platform-policy checks.
- [ ] Add idempotency keys, bounded retries and an append-only action log.
- [ ] Test failure and recovery paths with non-production accounts.
- [ ] Verify the global pause switch prevents new jobs and safely stops queued work.

A dashboard status label is not evidence that a platform integration is connected. Only show a channel as connected after a successful OAuth handshake and a verified API account lookup.
