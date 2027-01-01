# Rounds

## Decisions

- 2027-01-01: Previous cook run (favicon, shipped 2026-12-14) moved to
  `cook-archive/2026-12-14/`.
- 2027-01-01: Cook loop adapted for a document: "stills" = draft sections,
  "critics" = fresh-context reviewers scoring against the BRIEF bar.
- 2027-01-01: No intake questions; assumptions logged in BRIEF.md.

## Round 00: research and audit

Live site audit (measured, 2027-01-01):

- https://ogently.com serves 200, `index, follow`, canonical set, sitemap
  advertised; www 308 to apex; staging serves `X-Robots-Tag: noindex`.
- Title and description say "Free Real Estate CRM" / "with a free plan". Pricing
  is 60 days free then paid (`config/pricing.ts`). Untrue claim, live.
- Indexable pages: 3 (`/`, `/terms`, `/privacy`).
- Search (WebSearch, US index): `site:ogently.com` and "Ogently real estate CRM"
  return no ogently.com pages.
- Bing verification meta present; no Google verification meta in HTML (may be
  DNS; not measured). GTM container present.
- No brand social profiles; footer offers share links only.
- PWA manifest + service worker + push exist; no `/.well-known/assetlinks.json`
  (needed for a Play Store TWA).
- No UTM / signup-source capture found in auth code.
- Browser screenshots: `cook/refs/R01..R03` (Ogently 1440, Ogently 360, FUB 1440).

Research agents launched: Follow Up Boss deep dive; market, SEO, social, legal.

## Round 01: strategy draft + checklist roadmap

User's words (mid-run): "let's create a proper roadmap for our marketing. We'll
complete our task step by step in the roadmap file... Once the tasks are done,
we will add a check."

Decision: split into `docs/marketing/STRATEGY.md` (why, research, rules) and
`docs/marketing/ROADMAP.md` (ordered checklist, ▶ pointer, Done lines with proof,
gates per phase). Indexed in `docs/README.md`.

Critic 1 (fresh context) scores: evidence 6, honesty 7, specificity 7,
prioritisation 6, can/can't 8, fit 7, tracker usability 8. 12 material findings,
all accepted:

- billing build + real day-60 deadline moved into Phase 0 (0.4, 0.5)
- "set up for you" replaced by guided setup on the broker's phone (no OTP/login)
- backend cohort report + spend log as source of truth (0.15)
- circular gate (runbook) and over-strict Gate 0 fixed; measurement = parallel track
- timezone fix moved to Phase 1 parallel track (1.21); FUB pages depend on it
- AGENTS.md conflicts (domain open question, "not through marketing") -> 0.3 decisions
- Play compliance pack (anti-steering, Data safety, deletion URL) -> 1.17
- Hindi-content vs English-app flagged; real cheap-phone test (0.19)
- unsourced comparative claims qualified; rivals table dated; FTC figure dated
- TRAI consent-before-contact rule added
- "50 paying by May" turned into a target, Phase 4 gate added

Formatting: prettier check passes on both docs and README. 76 tasks
(19/22/17/11/7) match the progress table.

## Round 02: re-review

Critic 2 (same reviewer, re-read): 11 of 12 fixed, evidence partly (rival rows
dated but no per-row links; sources listed at end). Scores: evidence 7,
honesty 9, specificity 8, prioritisation 8, can/can't 9, fit 8, tracker 9.
4 new findings, all applied:

- Gate 2 now needs impressions (clicks moved to Phase 3 goal); gate only holds
  the paid tests 3.5/3.6
- Gate 3 depends on the budget choice; 3.1 sets the cost limit
- Play: default "no checkout in the Play app" for 2027; Play Billing needs its own task if chosen
- GST: entity + GST registration in 0.5, GST-inclusive billing, "includes GST" on /pricing

Stop check: evidence 7 < bar 9 (needs per-row source links, a user-facing
polish, not a blocker). Shipped to user with that gap stated. Time used ~1 run.
