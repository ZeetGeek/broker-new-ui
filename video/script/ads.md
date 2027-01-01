# Ogently ads: Meta and Google (YouTube)

Two English ads, four files. Voice: Brian (the walkthrough voice), `eleven_multilingual_v2`, a
little brighter and faster than the walkthrough (`voice/ads.ts`). Lines, caption phrases and cut
cues live in one place: `src/ads/script.ts`.

| File                         | Where it runs                                       | Size      | Length |
| ---------------------------- | --------------------------------------------------- | --------- | ------ |
| `out/ads/Ad-Meta-9x16.mp4`   | Instagram and Facebook Reels, Stories               | 1080×1920 | ~21 s  |
| `out/ads/Ad-Meta-4x5.mp4`    | Instagram and Facebook Feed                         | 1080×1350 | ~21 s  |
| `out/ads/Ad-Google-16x9.mp4` | YouTube in-stream (skippable), Demand Gen landscape | 1920×1080 | ~21 s  |
| `out/ads/Ad-Google-9x16.mp4` | YouTube Shorts, Demand Gen vertical                 | 1080×1920 | ~21 s  |

Why about 20 s: short enough to run as a Reel and to avoid skips, long enough to show the problem,
the app and a CTA that holds on screen for about 5 s. Captions are burned in as big kinetic type
(it doubles as the headline), because most Meta ads play muted.

Safe area (9:16): text stays between 280 px from the top and about 1250 px down; the bottom 35%
is left to Reels/Shorts buttons and captions. The end card's arrows point at Meta's own CTA button.

Art (AI-generated, `public/ads-art/`, prompts in `script/ad-art-prompts.md`): night, day and
end-card backgrounds; the broker "Arjun" in four poses (stressed, phone, thinking, pointing); a
diary and sticky-note props. The phone is the designer's iPhone mockup (`public/mockup/iphone.png`,
from `iphone.svg`).

Screens are real Ogently screens from the US sample account (`capture/dev/ad-stills.ts`, read-only),
so the end card carries "App screens show a sample account."

---

## Meta · "Still running your deals from WhatsApp?"

Idea: name the three places a broker's business lives today, let them land as cards, sweep them
away with the logo, then show the one app. Ends on a lime "Start free" button that gets tapped.

| Time      | Voice                                                           | Picture                                                                                         |
| --------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 0:00–0:04 | Still running your deals from WhatsApp, a diary… and memory?    | Chat card lands on frame one, then a diary page, then a lime "Memory" card                      |
| 0:04–0:05 | Meet Ogently.                                                   | Cards swept away, logo lands                                                                    |
| 0:05–0:09 | Every client, listing and follow-up, in one app on your phone.  | Phone rises: Clients, then Listings, then Tasks                                                 |
| 0:09–0:11 | Call or WhatsApp in one tap.                                    | Camera pushes in on a client's WhatsApp button, tap                                             |
| 0:11–0:13 | See every deal, and what you'll earn.                           | Pipeline, then Earnings ($38,100 card)                                                          |
| 0:13–0:21 | Try it free for sixty days. No card needed. Tap below to start. | End card: logo, "Try it free for 60 days", No card needed, Start free, ogently.com, arrows down |

## Google · "Quick test, broker"

Idea: three questions every broker should answer in a second, a timer draining under each.
"Had to think?" Then the real app answers them and each one ticks off. Logo on screen from frame
one, because YouTube viewers can skip at 5 s.

| Time      | Voice                                                                                                           | Picture                                                                            |
| --------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 0:00–0:02 | Quick test, broker.                                                                                             | "3 questions" chip, big title, logo in the corner                                  |
| 0:02–0:07 | Where's the owner's number for that villa? Who needs a follow-up today? And what have you earned so far?        | Questions stack, timer bar drains under each, clock ticks                          |
| 0:07–0:08 | Had to think?                                                                                                   | Questions blur, "Had to think?"                                                    |
| 0:08–0:16 | With Ogently, it's all one tap away. Your listings, clients, follow-ups and earnings, in one app on your phone. | Logo + checklist, phone: villa listing (tap Call owner ✓), Tasks (✓), Earnings (✓) |
| 0:16–0:21 | Start your sixty-day free trial today. No card needed.                                                          | End card: "Start your 60-day free trial", No card needed, Start free, ogently.com  |

---

## Make or change

```bash
npm run voice:ads                      # voice for every ad whose line changed (transcribes it back)
npm run voice:ads -- --ad meta --seed 11   # re-take one ad
npx remotion render src/index.ts Ad-Meta-9x16 out/ads/Ad-Meta-9x16.mp4 --crf=18
```

Takes in use: both seed 11 (seed 4242 said "Urgently" in the Meta take and had a stray sound
before "Quick" in the Google take).

Sound: voice, a soft AI-generated bed (`public/sfx/bed-loop.mp3`, looped from `bed.mp3`) and
short effects (`public/sfx/`), all from ElevenLabs sound generation. The Music API needs a paid plan.

## Before publishing

- Regenerate the voice and the sound effects on a paid ElevenLabs plan: the free plan has no
  commercial licence.
- Confirm **ogently.com** is the address to show (the production domain is still an open question
  in `AGENTS.md`).
- Meta: choose the **Sign up** button in Ads Manager (the end card points down at it).
- Google: set the final URL and a "Start free" call-to-action headline in the ad.
