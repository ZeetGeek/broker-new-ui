# Rounds

## Decisions

- Intake skipped: user gave full freedom and the look is approved; capped small job.
- Final render allowed without a new stills gate: only timing changes, look unchanged and approved.

## Round 1

- Measured (voice/lag-report.ts): scene-start freezes 1.1-2.7s (en 3,5,6,7,9; hi 3,5,6,7), stutter bursts of 0.27-0.44s pieces at 1.6x with jumps (en 3,5; hi 3,5,6,7), stacked 0.45s breaths (hi 7, en 3,7,9).
- Fix (src/timeline.ts): opening lead-in plays in slow motion (down to 0.25x) under a connecting line instead of freezing; short picture gaps slow to 0.5x before any hold; gaps < 1.5s keep 1x and cut once on the next phrase (no fast-forward bursts); max speed 1.6x -> 1.4x; added breaths capped 0.3s (comma 0.1s).
- Measured after: freezes > 0.3s: none (en, hi). Added breaths <= 0.30s. Scene-to-scene audio gap en 0.62-0.94s, hi 0.65-0.99s (story scenes 1->2 kept at 1.6/1.9s on purpose). en 3:39, hi 3:44.
- Stills: cook/stills/r01/sheet.jpg, 9 frames at slowed openings and cuts; every frame shows the screen its words describe (eyeballed, not critic-scored).
- Shipped: out/walkthrough-en.mp4 (218.6s, 41.5 MB) and out/walkthrough-hi.mp4 (224.0s, 41.9 MB), durations checked with ffprobe against the timelines, copied to ~/Downloads. en whisper check: no skipped or repeated words. hi: timing reports only (whisper unreliable for Hindi).
