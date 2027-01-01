# Ogently walkthrough video

Standalone package (own `node_modules`), kept out of the Next.js app build,
lint, typecheck and knip. Same video in two languages: English (`en`) and
Hindi (`hi`).

| Step    | Tool       | Folder                                      |
| ------- | ---------- | ------------------------------------------- |
| Capture | Playwright | `capture/` → writes to `public/recordings/` |
| Voice   | ElevenLabs | `voice/` → writes to `public/voice/<lang>/` |
| Edit    | Remotion   | `src/` → renders to `out/`                  |

## Setup

```bash
cd video
npm install
npx playwright install chromium
```

Create `video/.env` (git-ignored) with:

```
ELEVENLABS_API_KEY=your-key
```

## Commands

```bash
npm run studio         # Remotion Studio preview
npm run compositions   # list compositions (Walkthrough-en, Walkthrough-hi)
npm run render -- Walkthrough-en out/walkthrough-en.mp4
npm run typecheck
```
