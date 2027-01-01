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

## Ads (Meta + Google)

Four cuts from two English ads: `Ad-Meta-9x16`, `Ad-Meta-4x5`, `Ad-Google-16x9`, `Ad-Google-9x16`.
Brief, timings and pre-publish checklist: `script/ads.md`. Lines and caption phrases: `src/ads/script.ts`.

```bash
npm run voice:ads                                   # ElevenLabs takes for changed ad lines
npx remotion render src/index.ts Ad-Meta-9x16 out/ads/Ad-Meta-9x16.mp4 --crf=18
```

## Voice pipeline (run in this order)

```bash
npm run voice -- --lang en --force   # ElevenLabs takes, one per scene (eleven_multilingual_v2, fixed seed)
npm run voice:mix -- --lang en       # one narration.wav + timeline.json for the whole walkthrough
npm run voice:check -- --lang en     # local whisper.cpp transcript vs script: repeats, skips per scene
```

`voice:mix` places each line on the walkthrough timeline from the beats the
recordings logged, splitting a take only inside a real pause in the audio
(ElevenLabs word timings drift up to ~150 ms, so splitting by them clips words).
Remotion plays that single track; re-run `voice:mix` after any new take or
re-recorded scene.
