# Local launch checklist

## Local AI and text creation
- [ ] Install Ollama for macOS and open the app.
- [ ] Download `qwen3.5:4b` with `ollama pull qwen3.5:4b`.
- [ ] Confirm model is installed with `ollama list`.
- [ ] Copy `.env.example` to `.env.local`; no API key is required.
- [ ] Run `npm install` and `npm run dev`.
- [ ] Confirm dashboard reports Ollama online.
- [ ] Run one Scout search and one Creator draft.

## Local image generation
- [ ] Install ComfyUI Desktop for Apple Silicon from https://www.comfy.org/download.
- [ ] On first launch, finish setup and click Install to install a local ComfyUI build.
- [ ] Open the build from the Builds page and wait until its status says Running.
- [ ] Confirm ATLAS detects ComfyUI on localhost ports 8188, 8000, 8001 or 8189; custom ports can be set in COMFYUI_BASE_URL.
- [ ] Install one compatible checkpoint model into ComfyUI's `models/checkpoints` folder.
- [ ] Start or restart ComfyUI after installing the checkpoint if it is not detected.
- [ ] Open ATLAS and confirm Visual Studio reports Local models ready.
- [ ] Generate one square or portrait test image.
- [ ] Confirm the image appears in Visual Studio and is stored below `data/media/images`.

## Local media production (planned)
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
- Do not expose the local Next.js, Ollama or ComfyUI server to the public internet.
- No cloud fallback or paid API calls in strict-zero mode.
- Keep a global pause switch, local action log, daily limits and quiet hours before unattended publication.
