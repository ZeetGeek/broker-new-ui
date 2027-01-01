# Brief: Ogently favicon, light and dark

Target: Replace the Next.js default favicon with the Ogently app mark,
shipped as two theme-aware variants.

- Browser theme **dark** → show the **light** artwork (cream field, brand
  green mark).
- Browser theme **light** → show the **dark** artwork (brand-deep field,
  highlight mark — the existing app icon).

References: `cook/refs/R01.png` (existing `ogently-app-icon.svg`, the dark
tile), `R02.png` (the bare mark, `ogently-logo.svg`). These are the source
of truth for the artwork; `docs/DESIGN.md` §4.9 is the rulebook.

Bar (10-point, critic-scored): 16px recognisable 9 | 32px crisp 9 |
theme mapping correct 10 | palette legal per DESIGN.md §4.9 10 |
head markup correct 10 | legacy paths covered 9.

Calibration offset: none (no user score given yet).

Rules: brand tokens only. `#0F3D2E` brand-deep, `#C9F24D` highlight,
`#EFEAE0` canvas, `#1B7A5A` brand. Lime never on cream. Never urgent
or danger. No gradients. No rotation, no outline, no drop shadow.
Favicon is the one place the mark may drop the diagonal wedge: at 16px
the 22% white overlay reads as dirt, not light. Windows may be nudged
for 16px legibility. No new hue. No third-party asset.

Time: hard cap ~2h. Started: 2026-12-14 10:46 IST.

Usage: normal session.

Hardware: browser UI, 1x and 2x device pixel ratio.

Deliverable: two SVG favicons in `public/logo/`, a 180px Apple touch
icon, a 32px `/favicon.ico`, and `app/layout.tsx` metadata wiring with
`media` conditions. Verified in a real browser with both schemes.

Permissions: download no, push no, publish no.

User's words: "use that new logo as a favicon" / "if the browser theme
is dark, show the light version, and if the browser theme is light, you
have to show the dark version" / "Dark version means use a
brand-coloured green logo in a dark, and in light, use a white one or
anything else which fits better."
