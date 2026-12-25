# Local launch checklist

## First local run
- [ ] Install Ollama for macOS and open the app.
- [ ] Download `qwen3.5:4b` with `ollama pull qwen3.5:4b`.
- [ ] Confirm model is installed with `ollama list`.
- [ ] Copy `.env.example` to `.env.local`; no API key is required.
- [ ] Run `npm install` and `npm run dev`.
- [ ] Confirm dashboard status reads Local AI ready.
- [ ] Run one Scout search and one Creator draft.
- [ ] Confirm `data/atlas.sqlite` is created.
- [ ] Back up `data/` if research and drafts need to be retained.

## Before local media production
- [ ] Install ComfyUI local build and download a compatible model.
- [ ] Test one low-resolution image workflow before increasing resolution.
- [ ] Install FFmpeg and confirm `ffmpeg -version`.
- [ ] Install local Whisper and confirm transcription on a short test clip.
- [ ] Check available disk space and model storage.

## Before connecting social accounts
- [ ] Verify account type, official API eligibility, current scopes and platform rules.
- [ ] Keep tokens local and out of Git.
- [ ] Keep Instagram publishing manual until Meta's public media URL requirement is satisfied through a safe, zero-cost route.
- [ ] Keep Facebook manual until an authorized Page upload connector is implemented and tested.
- [ ] Enable YouTube API only if OAuth/project quota requirements are met.
- [ ] Keep X manual in strict-zero mode.

## Safety
- Never commit `.env.local`, SQLite data, OAuth secrets, refresh tokens or media.
- Do not expose the local Next.js or Ollama server to the public internet.
- No cloud fallback or paid API calls in strict-zero mode.
- Keep a global pause switch, local action log, daily limits and quiet hours before unattended publication.
