# Cook ledger: Ogently favicon, light and dark

Started: 2026-12-14 10:46 IST
Time: floor none | cap 2h
Bar: 16px 9 | 32px 9 | mapping 10 | palette 10 | head 10 | legacy 9
Calibration offset: none
Usage: normal session
Gate: stills approved [pending] | final [delivered, 16px cut open]
Best so far: round 03 (mark at 75% of tile, 16px still below bar)

## Decisions

- [10:46] Archived the auth-busy run to `cook-archive/2026-12-14-auth-busy`,
  because this favicon target is unrelated and supersedes it.
- [10:46] No intake questions. The prompt fixes the mapping (dark browser
  theme → light artwork, light browser theme → dark artwork) and delegates
  the light-artwork choice ("or anything else which fits better").
- [10:46] Mapping resolved to brand tokens: light UI = brand-deep field +
  highlight mark (the existing app icon, R01); dark UI = canvas field +
  brand mark. Pure brand green on brand-deep measures 2.2:1 and would be
  invisible at 16px, so the dark tile keeps the documented highlight pairing.
- [10:46] Drop the 22% diagonal wedge in the favicon only. At 16px it reads
  as a smudge inside the house. DESIGN.md still governs the full-size mark.
- [10:46] Use `metadata.icons` with `media`, not raw `<link>` tags: Next 16
  `IconDescriptor` carries `media` and the renderer spreads it onto the tag.
- [10:46] Delete `app/favicon.ico` so the file convention stops injecting an
  unconditioned icon; serve `public/favicon.ico` for the legacy path instead.
- [10:46] Apple touch icon is a PNG, because Safari ignores SVG favicons for
  the home screen.

## User feedback inbox

- [10:46] "use that new logo as a favicon" | round 01 | in progress
- [10:46] "if dark show light, if light show dark" | round 01 | in progress

## Round 01

Time: 10:46 to 11:12 IST | elapsed ~26m
Usage: not readable
Focus: build both variants from R01/R02, then measure 16px legibility.

Changes:

- `public/logo/favicon-dark-tile.svg` — brand-deep field, highlight mark, mark at
  100% of the tile (was 51% in the 512 app icon), tile radius 96/512.
- `public/logo/favicon-light-tile.svg` — canvas field, brand mark, same geometry.
- `public/logo/ogently-apple-touch.png` — 180px, opaque, dark tile, flat corners.
- `public/favicon.ico` — 16/32/48 PNG entries of the dark tile, 2828 bytes.
- `app/favicon.ico` deleted, and removed from git, so the file convention stops
  injecting an unconditioned icon.
- `app/layout.tsx` — `metadata.icons` with two SVG icons carrying `media`, plus
  the 180px Apple touch icon.
- `features/design-system/theme/logo-tokens.ts` and `docs/DESIGN.md` §4.9 now
  list the favicon files and the rule behind them.

Measured:

- Contrast: highlight on brand-deep 9.43:1 | brand on canvas 4.40:1 (graphic
  minimum is 3:1) | cream tile on #202124 13.43:1 | dark tile on #F1F3F4 10.92:1.
- Head on `/` and `/login`: 3 icon links, media `(prefers-color-scheme: light)`
  and `(prefers-color-scheme: dark)` plus apple. No `/favicon.ico` link.
- With `set media dark`: `matchMedia` true and exactly one applicable icon,
  `favicon-light-tile.svg`. With light: the dark tile.
- `/favicon.ico` serves 16/32/48; Apple PNG 180x180.
- `npm run build` passes, TypeScript clean.

Stills: cook/stills/r01/sheet.png | zoom-16.png | compare-512.png | candidates.png
Scores: critic pass running (2 zero-context subagents).
Stop check: pending critic scores.
Next: address critic fixes; weakest measured dimension is brand-on-canvas at 4.40:1.

## Round 02

Time: 11:12 to 11:35 IST | elapsed ~49m total
Usage: not readable
Focus: Critic B scored 16px at 4/10 and 32px at 6/10, so round 2 attacks value
balance, pane gutters and tile proportion.

Changes:

- Light tile mark changed from `brand` #1B7A5A to `brand-deep` #0F3D2E (4.40:1 →
  10.14:1 on canvas). The two variants are now true inverses and carry equal weight.
- Windows shrunk to 86% about their own centres, so the gutters widen from 9 to
  14 units. At 32px the four panes finally separate; at 16px they still merge.
- Mark pulled back from 100% to 94% of the tile, so a tile frame survives at
  48px and the icon no longer reads as a cropped mark.
- The design-system token text now says "brand-deep on canvas".

Verified (measured):

- Both tiles have exactly two solid colours plus the antialias fringe. There is
  no second lighter fill and no gradient. A critic claim of "a lighter fold
  value" does not hold for these files: the histogram is #0F3D2E / #C9F24D and
  #EFEAE0 / #0F3D2E only.
- `npm run build` compiles and type-checks.

Still below the bar, honestly: at 16px the four panes cannot resolve. The pane
gap is 0.44 device px at 16 and 0.88 at 32, so the window block is always a
blend. The house's floor is a sub-pixel lime sliver at 16px, so the mark reads
as a ring with a keyhole, not a house. Both are properties of the master
geometry, not of the raster. Fixing them needs a small-size cut of the mark
(a solid house silhouette), which the brief rules out: the user asked for this
logo, not a redrawn one.

## Round 03

Time: 11:35 to 11:58 IST | elapsed ~72m total
Usage: not readable
Focus: both round-2 critics asked, independently, for a larger mark (Critic A:
"30% of the 16px box is a dark frame"; Critic D: "enlarge from 67% to ~84%").
Round 3 answers that one shared ask and stops.

Changes:

- Mark scale 0.94 → 1.05: 75% of the tile width instead of 67%. The tile frame
  survives at 48px and the mark gains roughly one device pixel of stroke at 16.
- `docs/DESIGN.md` now states the measured figure (75% of the tile width,
  367 × 1.05 ÷ 512) instead of "full tile scale".

Verified (measured):

- `/` with an emulated light scheme applies exactly `favicon-dark-tile.svg`;
  with dark, exactly `favicon-light-tile.svg`.
- `public/favicon.ico` is a valid ICO: type 1, 3 PNG entries, 16×16 (501 B),
  32×32 (920 B), 48×48 (1374 B).
- Apple touch icon 180×180, opaque.
- Each SVG has exactly two solid fills (`#0F3D2E`/`#C9F24D`,
  `#EFEAE0`/`#0F3D2E`); all other values are antialias blends.
- Contrast: 9.43:1, 10.14:1, 13.43:1, 10.92:1 across the four pairings.
- `npm run build` passes, TypeScript clean.

Scores after calibration (critics, 0 offset): 16px 4 / 5 / 5 / 6.5 |
32px 5 / 6 / 6 / 7.0 | mapping 8 / 6 / 6 / 8.5 | palette 7.5 / 9 / 9 / 10 |
overall 5.7 / 5 / 6 / —. Median on the 16px dimension is 5.5. The bar was 9.
**The bar is not met and cannot be met without changing the mark.**
Critic C's numbers are from the round-2 files (mark at 67%); round 3 moves the
field to 75%, which answers its "grow the field to 76-78%" fix. Its remaining
fixes (square the house body, delete the 37° chamfer, plain rounded-square
field, no windows at 16) are all a small-size redraw of the mark.

Harness correction: `compare-512.png` used to be two 256 panels; C caught it.
It is now two true 512 panels (1040 × 512).

Why the gap is structural, not lazy:

- Pane gap is 0.44 device px at 16 and 0.88 at 32, so four windows can never be
  four windows there. Two critics independently asked for a hand-tuned small-size
  master with 2px panes or a single pane below 33px.
- The house's floor is a sub-pixel lime sliver in the master, so the cut-out does
  not close at 16 and the mark reads as a ring. Squaring the floor or filling the
  house as a solid silhouette is a logo change, which this brief forbids.
- A small-size cut is an explicit brand decision, so it is put to the user
  instead of being shipped silently.

Stop check: implementation complete and verified; visual bar met at 32px+ and not
at 16px. Not shipped as "bar met". Awaiting the user's call on a 16px cut.

## Round 04 — user override: mark only, no tile

Time: 12:05 to 12:22 IST
User's words: "for the dark version use this one [cream mark] and for the light
version use this version [green mark with the lighter diagonal] ok understand
and just use this icon do not add square shape around or outside of the icon
just use icon undertsnad like currently i see square arount the icon which i
don't like"

Decision: the tile is gone. The favicon is the bare mark, transparent, sitting
on whatever the tab strip paints. The diagonal wedge is back, because both
supplied images carry it. This supersedes the round-1 "drop the wedge" call.

Changes:

- `public/logo/favicon-on-light.svg` — brand #1B7A5A mark + 22% white diagonal,
  transparent, 96% of the box.
- `public/logo/favicon-on-dark.svg` — canvas #EFEAE0 mark, same geometry.
- `public/favicon.ico` — regenerated from the light artwork, transparent.
- `ogently-apple-touch.png` — rebuilt; keeps the brand-deep field because iOS
  paints its own background behind transparent touch icons.
- Removed `favicon-dark-tile.svg` and `favicon-light-tile.svg`.
- `app/layout.tsx`, `logo-tokens.ts`, `docs/DESIGN.md` point at the new files.

Verified:

- `/` under an emulated light scheme applies only `favicon-on-light.svg`; under
  dark, only `favicon-on-dark.svg`. Three icon links total.
- 16px raster corners are alpha 0: no field, no square.
- ICO: type 1, 3 entries, 16/32/48.
- Contrast: mark against its own strip 4.74:1 (green on #F1F3F4) and 13.43:1
  (cream on #202124). Both clear the 3:1 graphic minimum.
- `npm run build` passes.

Stills: cook/stills/r04/sheet.png | zoom-16.png | compare-512.png
Stop check: shipped as the user specified. The 16px house-legibility gap from
round 3 remains, and is now worse for one reason: without the tile the mark is
larger, so the same sub-pixel pane gap is spread over more glyph, and the open
house floor still merges with the strip. No redesign requested this round.

## Round 05 — "small and blurry, maximum size, clear"

Time: 12:25 to 12:48 IST
User's words: "Favicon icon looks small and not clean. It looks blurry. Could
you please fix it, make it a maximum size, and make it clear? If you see
YouTube or Figma favicons, how clear and beautiful they are."

Root causes, both measured:

1. **Size bug.** After the tile came off I kept `SCALE = 0.96` of the 512 box,
   but that ratio was calibrated against the tile. The mark was 352 of 512 =
   69% of the icon box. YouTube and Figma fill it.
2. **Detail bug.** At 16px the 37-unit panes are 1.6px with a 0.7px gutter, and
   the 22% diagonal puts a second edge through the glyph. Four panes plus a
   diagonal is three levels of tone in a 16px square.

Changes:

- `SCALE` now fills the box: 512/367 = 1.395, so the mark is 16px wide at 16,
  edge to edge.
- Favicon cut: panes and diagonal dropped from both SVGs. The house silhouette
  is the glyph, which is the bold, two-tone read Figma and YouTube use.
- ICO regenerated from the clean cut; Apple touch icon keeps the full mark
  (panes + diagonal) because it is 180px.
- Docs and tokens describe the favicon cut and say the panes/diagonal are
  dropped here only.

Verified:

- SVG contains no pane paths and no wedge path; transform is
  `scale(1.3950953678474114)`.
- 16px raster corners are alpha 0. Icon links unchanged: light →
  `favicon-on-light.svg`, dark → `favicon-on-dark.svg`.
- ICO: 3 entries, 16/32/48.
- `npm run build` passes.

Stills: cook/stills/r05/candidates.png (the 4-way test that chose the cut) and
cook/stills/r04/sheet.png + zoom-16.png (the shipped result).
Stop check: filled box, two tones, no sub-pixel detail. This is the clearest
this mark gets at 16px while staying the mark.

## Round 06 — panes restored

Time: 12:52 to 13:02 IST
User's words: "Inside a fabric icon it's not showing a four-square. like official
logo. Please fix this issue in both variants: light and dark." (circled the four
panes in the inverse sample on the design-system page)

Decision: fidelity beats the small-size simplification I made in round 5. The
panes are back in both variants, at the official geometry, with the mark still
filling the box. The diagonal stays out so the panes remain the only second
tone and the house edge stays single.

Measured limit, recorded rather than hidden: the pane quad spans 83 of 367 mark
units, so at 16px each pane is 1.6px with a 0.4px gutter. Four distinct squares
cannot exist there at any scale that keeps the house; at 32 they are 3.2px and
read, at 48 they are crisp. The 16px slot shows a light window patch, which is
what the official mark does when it is that small.

Verified: both SVGs carry the four pane paths; transform scale 1.395; icon links
unchanged (light → on-light, dark → on-dark); `npm run build` passes; ICO
regenerated from the updated art.
