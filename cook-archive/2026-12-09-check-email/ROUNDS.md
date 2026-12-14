# Cook ledger: Auth check-your-email

Started: 2026-12-09 12:44 IST
Time: floor none | cap 1.5h
Bar: layout 9 | hierarchy 9.5 | type/components 9 | color 9 | motion 8.5
Calibration offset: none yet
Usage: normal session
Gate: stills approved [n/a — consistency with live auth] | final [in progress]
Best so far: —

## Decisions

- [12:44] Scope both forgot-password sent and verify-pending, because same pattern and user asked for app-wide component reuse.
- [12:44] No external look refs; match existing auth/empty-state visual language, because user said look the same as other pages.
- [12:44] Extract shared AuthCheckEmailPanel at two call sites, because structure is identical and drift caused the inconsistency.
- [12:44] Strengthen AuthSuccessCheck with empty-state-style border + slightly larger mark, because R01 arrow called out the weak check.
- [12:44] Resend uses accent when ready (like other primary auth CTAs), outline while cooling down.

## User feedback inbox

- [12:41] "please redesign this don't code yet" | intake | done
- [12:43] "just go ahed and redesign it make sure ui looks same like other page and use same component" | round 01 | done
- [12:46–12:48] primary green resend, link footer, filled check, match reset/login layout | done
- [12:57] "when i press the send button the input giggle left and right and because i've used container it's cutting … fix that issue? in all auth pages" | round 02 | open → round 03
- [13:02] "show it's cutting please fix this" + screen recording | round 03 | open

---

## Round 01

Time: 12:44 to 12:50 IST | total elapsed ~0.1h
Usage: n/a
Focus: S01 hierarchy + shared components, because user asked for consistency and marked the check.

Changes:

- Added `features/auth/auth-check-email-panel.tsx` — shared check + AuthHeading + actions stack
- Wired forgot-password sent step and verify-pending through that panel
- Strengthened `AuthSuccessCheck`: block-20 circle, brand/25 border, shadow-xs, larger SVG (matches empty-state soft brand frame)
- Resend button: outline while cooling down, accent when ready (same as other auth primaries)
- Verify-pending email highlighted with font-medium text-ink like forgot-password

Stills: n/a (parity with live auth, not external comps)
Scores: not measured (consistency pass; user gate in chat)

Stop check: bar [awaiting user look] | floor [n/a] | stills [n/a] | final [shipped to tree]
Next focus: user visual check on forgot-password sent + verify-pending

---

## Round 02

Time: 12:57 IST | total elapsed ~0.3h
Usage: n/a
Focus: motion / shake clipping on auth, because user marked cut edges during input giggle.

Changes:

- `.t-page-slide` keeps `overflow: hidden` for page transitions but adds inline shake gutter
  (`padding-inline` + compensating negative `margin-inline` using
  `max(--shake-distance, --shake-overshoot)`) so ±6px error shake is not clipped
- Covers every auth flow that uses the slide container (forgot-password, register-wizard)
  and any Input/Select/Combobox shake inside it

Decisions:

- [12:57] Fix at `.t-page-slide` (shared), not per-page, because that overflow is the cutter
  and login/reset-set-password have no overflow clipper on the field column

Stills: n/a
Stop check: bar [no — still clipped] | floor [n/a] | stills [n/a] | final [no]
Next focus: round 03 — real clippers (filter + overflow)

---

## Round 03

Time: 13:02 IST
Focus: shake clip on forgot-password, because recording still shows flat cut edges.

Root cause (from frames + CSS):

1. Previous padding gutter failed: absolute `.t-page` with `inset-inline: 0` spans the padding box, so padding never became shake room.
2. Active `.t-page` used `filter: blur(0)` — a filter other than `none` still clips overflowing descendants in Blink/WebKit.
3. Project had added `overflow: hidden` on `.t-page-slide` (skill does not).

Changes:

- Remove `overflow: hidden` (and the ineffective padding/margin hack) from `.t-page-slide`
- Active page: `filter: none` + `will-change: auto` (not `blur(0)`)
- `.t-page { overflow: visible }`

Stills: `cook/stills/r02/shake_*.png` from user recording (still showed clip before this fix)
Stop check: awaiting user retest on `/forgot-password`
Next focus: confirm rounded red border fully visible during giggle
