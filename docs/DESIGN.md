# Design Rules

Single source of truth for visual design on this project. `.claude/rules/` and
`.cursor/rules/` only point here.

Target: **Next.js 16 (App Router, Turbopack) + Tailwind CSS v4 (CSS-first) + shadcn/ui**.

Token definitions live in `app/globals.css` under `@theme`. This document explains
what the tokens mean and when to use them. If the two disagree, `globals.css` is
wrong and should be corrected to match this file.

---

## Why this matters more here than on a typical web app

The reference design for this product is a warm, flat, single-hue dashboard. It works
because of restraint, not because of decoration. Three consequences drive every rule below:

1. **The owner approving a broker is the highest-stakes click in the product.** That
   screen has to read as trustworthy in under two seconds on a cheap phone. Trust here
   comes from clarity and hierarchy, not from badges, gradients, or colour.
2. **Users are on inexpensive Android phones over Indian mobile data, often 4G.**
   Every screen is designed at 360px first and adapted upward. A three-column desktop
   dashboard is a desktop enhancement, never the starting layout.
3. **Property photos are user-uploaded and inconsistent.** The visual system must hold
   up when the photo is dark, blurry, portrait, or missing entirely. Photos are content,
   never part of the palette.

---

## CSS length units

Author CSS, SCSS, CSS modules, and Tailwind arbitrary values in px when convenient.
The final PostCSS plugin, `postcss-pxtorem`, converts app CSS to rem after Tailwind,
including media queries, using a 16px baseline (`16px = 1rem`). Keep this conversion
baseline at 16; responsive sizing is controlled by the global root scale below.
Third-party stylesheets loaded directly from `node_modules` are excluded.

PostCSS does not process React inline styles or runtime CSS-in-JS. Use rem strings
for fixed inline lengths, or `pxToRem` from `lib/styles/rem.ts` for design values.
Use `measuredPxToRem` for DOM measurements and `measuredCssToRem` for transforms
returned by layout libraries: these use the current root font size so measured
positions do not drift when browser text size changes. Keep counts, opacity,
z-index, scale, SVG/canvas coordinates, and numeric library measurement APIs
unitless. Read CSS motion length tokens through `readRootPx`, since their built
values may be rem.

### Responsive root scale

`app/globals.css` owns `--layout-font-scale`. The root uses
`font-size: calc(100% * var(--layout-font-scale))`, relative to the browser's preferred
font size: 93.75% below 48rem, 96.875% from 48rem, and 100% from 80rem. Change these
three values in one place to tune layout density. Keep the existing Tailwind
breakpoints and the PostCSS conversion baseline unchanged.

Spacing, headings, and rem-sized surfaces scale together. Named body styles retain
their minimum readable sizes (14px body, 12px small/caption, 16px large body at the
default browser setting). Form fields and full-size actions reserve 44px on phone
layouts. Compact buttons, inline contact links, and tabs keep their chosen density.
Choose sizes by viewport and available space so touch and mouse lay out the same
controls at the same width. Control floors grow with browser text preferences.

---

## 1. Colour

### 1.1 The rule

One hue family (green) at three depths, one warm neutral family, and three reserved
signal colours. Nothing else. No blue, no purple, no second brand colour, ever.

Rough on-screen proportion, excluding photos:

| Band               | Share     | What                                              |
| ------------------ | --------- | ------------------------------------------------- |
| Warm neutral       | ~60â€“70% | Page canvas, card surfaces, body text             |
| Dark green / ink   | ~20%      | Primary buttons, attention cards, progress strip  |
| Mid green          | ~10%      | Prices, match scores, verified badges, active nav |
| Highlight + urgent | <5%       | One highlight per card maximum; urgency only      |

The 60-30-10 rule is the starting scaffold. The bright end runs tighter than 10% here
on purpose â€” a lime chip that appears twice on a screen means nothing.

### 1.2 Tokens

Neutrals are **warm**, never pure white or cool gray. This is the single biggest reason
the design does not read as a default shadcn scaffold. Do not replace `--color-canvas`
with `#FFFFFF` or a `gray-50`.

```
canvas          #EFEAE0   page background (warm cream)
surface         #FFFFFF   cards, sitting on canvas
surface-muted   #F7F4EE   inset strips inside a card
border          #E4DED2   hairline dividers, 1px
```

```
ink             #191C1A   primary text, near-black with a green cast
ink-muted       #52564B   secondary text, second line of a two-tone headline
ink-subtle      #61645A   captions, metadata, placeholder
```

```
brand-ink        #0B1F17   primary button fill (reads black, is green)
brand-deep       #0F3D2E   dark attention cards
brand            #1B7A5A   prices, match %, active state, links
brand-soft       #E3F2EA   badge and chip backgrounds
brand-soft-hover #D0E8DC   hover fill on brand-soft controls (same hue, one step deeper)
brand-text       #0B5A41   text sitting on brand-soft
```

```
stage-1         #0284C7   pipeline â€” New (sky-600)
stage-1-soft    #BAE6FD   pipeline â€” New, pill + column fill (sky-200)
stage-2         #7C3AED   pipeline â€” Contacted (violet-600)
stage-2-soft    #DDD6FE   pipeline â€” Contacted, pill + column fill (violet-200)
stage-3         #D97706   pipeline â€” Site visit (amber-600)
stage-3-soft    #FDE68A   pipeline â€” Site visit, pill + column fill (amber-200)
stage-4         #059669   pipeline â€” Negotiation (emerald-600)
stage-4-soft    #A7F3D0   pipeline â€” Negotiation, pill + column fill (emerald-200)
```

```
highlight       #C9F24D   lime. One per card, maximum. Never as text on cream.
highlight-ink   #1E3A05   text sitting on highlight
```

```
urgent          #C2410C   time pressure only
urgent-mid      #E8895A   icon/accent between urgent and urgent-soft
urgent-soft     #FBEBE0
pending         #92650A   wait state â€” in progress, no action required. Dark yellow.
danger          #B42318   destructive and reject actions only
danger-mid      #E2725F   icon/accent between danger and danger-soft
danger-soft     #FDECEA
success         #1B7A5A   confirms completion only â€” same value as `brand`
success-mid     #7BB89E   icon/accent between success and success-soft
success-soft    #E3F2EA   same value as `brand-soft`
```

### 1.3 Reserved meanings â€” do not dilute

`urgent` means **a deadline is approaching or has passed**. Representation request
expiring, RERA registration expiring, follow-up overdue, showing starting now. It never
appears on a heading, a border, an icon, or anything decorative. The moment it is used
for emphasis it stops carrying information.

`danger` means **this action destroys or denies something**. Reject a request, delete a
listing, remove a team member. It is a different colour from `urgent` because "your
deadline is close" and "you are about to reject this broker" are not the same message.

`highlight` marks **the one thing that matters most in a single card**. The current bar
in a chart, an open count, the currently active stage. Never two per card.

`success` means **this specific action just completed**. Representation approved, deal
closed, verification step done. It shares its hex value with `brand` on purpose â€” this
is not a fourth hue, it is a semantic alias so approval/completion moments stay
distinguishable in code and copy from routine brand usage (prices, active nav) without
adding a colour to the palette.

`pending` means **a process is in flight and the user cannot speed it up**. RERA
number submitted, waiting on verification. It is dark yellow so it does not steal
`urgent` orange. Never use it for a deadline.

`stage-1` â€¦ `stage-4` and their `-soft` fills are **pipeline surfaces only** â€”
New â†’ Contacted â†’ Site visit â†’ Negotiation. Each stage owns one Tailwind hue,
ordered cool to warm to resolved (sky â†’ violet â†’ amber â†’ emerald) so the board
reads left-to-right as forward motion and the four columns are told apart at a
glance. The solid tone carries dots and pill text; the `-soft` fill backs the
pill, and at 40% it tints the column.

These four hues are **the documented exception to the one-hue rule in Â§1.1**,
and the exception stops at the board. Do not use `stage-*` for buttons, badges,
or any surface outside the pipeline â€” outside it, green remains the only brand
hue.

### 1.4 Contrast

- Functional text, including captions and placeholders, must meet 4.5:1 against its
  actual surface. The updated `ink-muted`/`ink-subtle` tokens measure 6.27:1/5.03:1
  on canvas and 7.52:1/6.04:1 on white. Do not reduce text opacity or lighten these
  tokens without measuring the resulting contrast. Lighter colours are reserved
  for decorative or disabled content, not information needed to complete a task.
- `highlight` is only ever used on `brand-deep`, `brand-ink`, or as a fill with
  `highlight-ink` on top. Lime text on cream fails contrast badly.
- Never encode meaning in colour alone. A verified broker gets a badge with the word
  "Verified" in it, not a green dot. A stalled request gets a label, not a red border.

---

## 2. Typography

### 2.1 Faces

| Role    | Face                     | Token            | Applies to                                                          |
| ------- | ------------------------ | ---------------- | ------------------------------------------------------------------- |
| Display | Bricolage Grotesque      | `--font-display` | `h1`â€“`h6`                                                         |
| Body    | DM Sans                  | `--font-sans`    | `p`, `span`, `a`, `li`, `label`, `button`, `input`, everything else |
| Data    | DM Sans, tabular figures | `.tabular`       | Prices, areas, dates, match %, table columns                        |

Load both through `next/font/google` in `app/layout.tsx` with `display: "swap"` and
variable font axes. Never load them via a `<link>` to Google's CDN â€” it costs a
round trip on 4G and blocks first paint.

```ts
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";

const display = Bricolage_Grotesque({
    subsets: ["latin"],
    variable: "--font-display",
    display: "swap",
});

const sans = DM_Sans({
    subsets: ["latin"],
    variable: "--font-sans",
    display: "swap",
});
```

Numbers in prices, areas, and table columns use `font-variant-numeric: tabular-nums`
so a column of rupee figures aligns. Without this, `â‚¹85 L` and `â‚¹1.2 Cr` jitter against
each other in a list.

### 2.2 Scale

Two values per step: mobile first, then the desktop value after the `md:` breakpoint.

Each step is **one class** in `app/common.scss`. Apply that class plus a colour
utility (`text-ink`, `text-white`, `text-ink-muted`). Do not restack
`text-[28px] md:text-[40px] font-bold tracking-tight leading-[1.08]` â€” that is
what the class is for. Colour stays out of the class so the same step works on
cream and on `brand-deep`. `.eyebrow` is the exception: uppercase + `ink-muted`
are part of the pattern.

```tsx
<h1 className="h1 text-ink">12 requests. 3 waiting on you.</h1>
<p className="body text-ink-muted">Owners in your area are listing now.</p>
<p className="eyebrow">Next showing</p>
```

| Step             | Class        | Mobile | Desktop | Weight | Tracking | Leading |
| ---------------- | ------------ | ------ | ------- | ------ | -------- | ------- |
| Display 1        | `.display-1` | 44px   | 72px    | 700    | -0.03em  | 1.0     |
| Display 2        | `.display-2` | 38px   | 60px    | 700    | -0.03em  | 1.0     |
| Display 3        | `.display-3` | 32px   | 48px    | 700    | -0.02em  | 1.02    |
| h1               | `.h1`        | 28px   | 40px    | 700    | -0.02em  | 1.08    |
| h2               | `.h2`        | 24px   | 34px    | 600    | -0.02em  | 1.15    |
| h3               | `.h3`        | 22px   | 28px    | 600    | -0.01em  | 1.2     |
| h4               | `.h4`        | 20px   | 24px    | 600    | -0.01em  | 1.25    |
| h5               | `.h5`        | 18px   | 22px    | 600    | 0        | 1.3     |
| h6               | `.h6`        | 16px   | 20px    | 600    | 0        | 1.35    |
| Body large       | `.body-lg`   | 16px   | 18px    | 400    | 0        | 1.55    |
| Body             | `.body`      | 14px   | 16px    | 400    | 0        | 1.55    |
| Body small       | `.body-sm`   | 12px   | 14px    | 400    | 0        | 1.45    |
| Body extra small | `.body-xs`   | 12px   | 12px    | 400    | 0        | 1.4     |
| Eyebrow          | `.eyebrow`   | 12px   | 12px    | 600    | 0.1em    | 1.2     |

Tight tracking on display sizes is not optional â€” it is what makes Bricolage Grotesque
look intentional rather than default. Loose tracking at 52px reads as a fallback font.

Headings never go below 20px desktop (h6 floor) â€” that floor is what keeps a heading
reading as a heading rather than body copy. Body never goes above 18px desktop (Body
large ceiling) for the same reason in reverse. The two scales are read by face and
weight first, size second â€” h5/h6 stay display face + 600 weight even where their size
sits close to a body step's.

Eyebrow labels are uppercase, `ink-muted`, and sit directly above the value they
describe: `NEXT SHOWING`, `LOOKING FOR`, `NEEDS ATTENTION`. This is the only place
uppercase is allowed. Everything else is sentence case, including buttons and headings.

### 2.3 The two-tone headline â€” the signature element

Every top-level screen opens with one headline split across two colours at the same
size and weight. The first clause states the fact; the second states what it means.

```tsx
<h1 className="h1">
    <span className="text-ink">34 properties.</span> <span className="text-ink-muted">â‚¹24.8 Cr on the market.</span>
</h1>
```

This carries the hierarchy of the whole page for zero colour cost, which is why the
rest of the screen can stay quiet. Use it on the dashboard, browse, my properties,
my brokers, and site visits.

Both clauses end with a full stop. That is deliberate and consistent across screens.
Write real content into it â€” `12 requests. 3 waiting on you.` beats
`Welcome back, Rajesh.` because it tells the user what to do next.

---

## 3. Space, radius, and elevation

### 3.1 Spacing

8pt grid. Only these values: `4 8 12 16 20 24 32 40 48 64`. Tailwind's `p-1 p-2 p-3
p-4 p-5 p-6 p-8 p-10 p-12 p-16` cover all of them. Never write an arbitrary value
like `p-[13px]`.

- Card padding: 16px mobile, 20px desktop
- Gap between cards: `gap-card-grid` / `--card-grid-gap` (12px below 640px, 16px from 640px); use `gap="card-grid"` for virtual grids
- Gap between page sections: 24px mobile, 32px desktop
- Gap between a label and its value: 4px
- Gap between related rows: 12px

### 3.1a Control height

One height scale drives every interactive control â€” button, input, select
trigger, and anything else that sits in a form row. Five steps, `xs`â†’`xl`,
`calc(var(--spacing) * n)` off Tailwind's base unit so they stay on the 4px
grid:

```
--size-control-xs   24px   dense icon-only controls (icon-xs button)
--size-control-sm   32px   dense contexts â€” filters, tables, toolbars
--size-control-md   36px   default â€” most buttons and form fields
--size-control-lg   44px   desktop tap-target minimum
--size-control-xl   44px   large controls; preserves the touch minimum under the rem scale
```

Applied via `block-control-{step}` / `inline-control-{step}` (logical-property
utilities Tailwind generates from the `--size-control-*` tokens in
`app/globals.css`). Never a bare `block-9` or an arbitrary height on a control
â€” use the step name, so button, input, and select trigger stay the same
height at the same step without coordinating by hand. New form controls
(select trigger, textarea, checkbox/radio hit area) consume this same scale
instead of inventing their own heights.

Control text is 14px across all sizes and portals: inputs (including search and
number fields), textareas, selects, combobox values/chips, date/time fields, and
button labels. `--control-font-size` compensates for `--layout-font-scale` so the
phone, tablet, and desktop all render the same size while respecting browser text
preferences. Use `text-control`; size variants change geometry, not text size.
The shared base-layer rule enforces this value over local field overrides.
Labels, helper/error messages, and secondary option descriptions keep their own
typography.

### 3.2 Radius

The design uses compact, conventional rounded rectangles. Radius supports grouping and
touch affordance without making every surface look soft or capsule-shaped.

```
--radius-card    20px   cards, photo containers, dialogs, floating panels
--radius-inner   12px   inset strips, menu items, images inside cards
--radius-control 12px   buttons, inputs, selects, tabs, segmented controls
```

Badges are pills (`rounded-full`) â€” see Â§4.4. Checkboxes use `rounded-sm` (6px).
Controls use `rounded-control` (12px); cards and overlays use `rounded-card` (20px).
`rounded-full` is reserved for genuinely circular geometry such as avatars, radio
indicators, status dots, switch thumbs, and badges. It is not the default for
buttons, filters, or tabs.

Never apply a radius to a single-sided border. If a row uses `border-l` as an accent,
its radius is 0.

### 3.3 Elevation

Separation comes primarily from surface contrast: white cards on warm cream canvas,
dark panels against both. Shadows are a secondary, sparingly-used signal on top of
that contrast, never a replacement for it â€” the canvas staying off-white is still
what keeps card boundaries legible.

Five smooth elevation steps, ink-tinted (never pure black) and layered â€” a tight
near shadow plus a soft diffuse one, both at low opacity so they read as depth, not
as a drop shadow:

```
--shadow-xs   0 1px 2px -1px ink/6%                                    inputs, chips
--shadow-sm   0 1px 2px -1px ink/5%,  0 3px 8px -2px  ink/6%           resting card
--shadow-md   0 2px 4px -2px ink/5%,  0 8px 16px -4px ink/8%           raised card, hover
--shadow-lg   0 4px 8px -4px ink/6%,  0 16px 32px -8px ink/10%         dropdowns, popovers
--shadow-xl   0 8px 16px -6px ink/8%, 0 28px 56px -12px ink/14%        modals, sheets
```

Default resting cards use `shadow-sm` or no shadow at all â€” reach for `md` only on
hover/press feedback, `lg`/`xl` only for content that floats above the page (menus,
popovers, dialogs). Dark attention cards (`brand-deep`, `brand-ink`) never carry a
shadow; they already separate through fill contrast.

**Brand glow** — `--shadow-brand-glow` (`shadow-brand-glow`) is not an elevation step.
It is a brand-green lift (`0 2px 4px -1px ink/18%, 0 8px 16px -4px brand/45%,
0 14px 28px -6px brand/35%`) reserved for the floating mobile action fan (+) trigger. Inline
`<Button variant="accent">` uses the gentler `--shadow-brand-glow-soft`
(`0 1px 2px -1px ink/12%, 0 4px 10px -4px brand/30%, 0 8px 16px -8px brand/20%`). Never on cards, outline/ghost
buttons, or more than one primary action per screen; drop it when disabled.

**Danger glow** — `<Button variant="destructive">` uses `--shadow-danger-glow-soft`
(`shadow-danger-glow-soft`), matching the inline brand glow's offsets and blur in
the danger hue. Pair it with a solid `danger` fill and white text; drop the glow
when disabled. Danger menu items keep their existing styling.

The focus ring remains the one non-elevation `box-shadow` besides the button glows:
`0 0 0 2px var(--color-canvas), 0 0 0 4px var(--color-brand)`.

Borders are 1px `border`. A card may combine a hairline border with a shadow when it
sits on `surface` rather than `canvas`, but never stack more than one shadow step at once.

---

## 4. Component patterns

### 4.1 Card

White surface, 20px radius, no shadow. Optional eyebrow at top-left, optional status
badge at top-right, then content.

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ â— NEXT SHOWING    [Confirmed]â”‚  brand mark Â· eyebrow ink-muted Â· badge brand-soft
â”‚                              â”‚
â”‚ Today, 9:30 AM               â”‚  h2, ink
â”‚ Andheri Â· meet at the gate   â”‚  small, ink-muted
â”‚                              â”‚
â”‚ [Directions]  [Reschedule]   â”‚  primary action Â· secondary action
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

### 4.2 Dark attention card

`brand-deep` or `brand-ink` background, same 20px radius, light text. Reserved for
the one thing on the screen that needs action: pending requests, overdue follow-ups,
expiring listings.

**Maximum two per screen.** If everything is dark, nothing is urgent. On mobile, at
most one, and it sits above the fold.

Text on dark: headings at `#FFFFFF`, body at `#B8CFC4`, the count or metric in
`highlight`.

### 4.3 Buttons

| Variant           | Fill                                     | Text            | Use                                                                                                                                                                   |
| ----------------- | ---------------------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Primary           | `brand-ink`                              | white           | One per screen. Request to represent, Approve, Add property                                                                                                           |
| Accent            | `brand`                                  | `canvas`        | One per screen, marketing/hero CTAs only. Not for in-app screens â€” `Primary` owns those                                                                             |
| Highlight         | `highlight`                              | `highlight-ink` | Dark surfaces only (`brand-deep`/`brand-ink` cards). One per screen, max â€” the one action that leads on a dark attention card. Never on `canvas`/`surface`.         |
| Highlight outline | transparent, 1px `highlight`             | `highlight-ink` | Same dark-surface restriction as Highlight, lower emphasis.                                                                                                           |
| Outline           | Polaris white face (`btn-polaris-white`) | `#282828`       | Bordered actions site-wide (Call, Cancel, Share, icon buttons). Hover lightly darkens the face; pressed uses a top inset shadow. Keyboard focus rings remain visible. |
| Outline dark      | transparent, 1px `ink-muted`             | `ink`           | On dark / tinted surfaces where a white face would clash                                                                                                              |
| Secondary         | `secondary` fill                         | secondary fg    | Alternate filled action                                                                                                                                               |
| Surface           | Polaris white face (`btn-polaris-white`) | `#282828`       | White face on canvas. Quiet contained actions. Same face as Outline.                                                                                                  |
| Destructive       | `danger` with soft danger glow           | white           | Reject, Delete                                                                                                                                                        |
| Ghost             | none                                     | `ink-muted`     | Tertiary, inside cards                                                                                                                                                |

`brand-soft` fills hover to `brand-soft-hover` â€” one step deeper in the same green, never a different hue.

All use the standard 12px control radius. Height comes from the control-height scale (Â§3.1a):
`xs`/`sm`/`default`/`md`/`lg` map to `control-xs`/`control-sm`/`control-md`/
`control-lg`/`control-xl`. Icon sizes follow the same steps (`icon-xs` through
`icon-lg`). Button `lg` and input `lg` are the same height â€” never mix steps in
one form row. `md` (44px) is the desktop tap-target; `lg` (44px) is the mobile
tap-target floor, so use it on primary mobile actions. Minimum horizontal
padding 20px. Label is sentence case, verb first, one to three words, no
terminal punctuation.

On phone layouts (under 48rem), form controls reserve 44px. Standard `Button` and
`IconButton` sizes keep their face size and get an invisible 44px tap area
(`.touch-target::after` in `app/globals.css`), so buttons do not grow at the breakpoint. Use `lg` for primary actions and `lg` or `xl` for full-size `IconButton`
actions. The `sm` and `xs` sizes suit secondary toolbar actions and embedded
controls. Reserve enough space for each action to have its own tap area.

**Loading state** uses the `loading` prop on `components/ui/button.tsx`. The spinner is
`Tailspin` from `ldrs/react` (`import { Tailspin } from 'ldrs/react'`), `size="16"
stroke="2" speed="0.9" color="currentColor"`, so it inherits the button's text colour
in every variant. Never a hand-rolled SVG spinner, never a different loader component â€”
one spinner, one place, `components/ui/button.tsx`. `loading` disables the control, sets
`aria-busy`, and keeps the label on screen next to the spinner â€” it never replaces the
label with the spinner alone.

### 4.4 Badges and chips

One pill. Flat fill, no gradient, no border, no shadow. A 6px leading dot.

`body-xs` + weight 600 + `tracking-wide`, padding `4px 10px` (`py-1 px-2.5`),
`rounded-full`, `gap-1.5`.

Colour is a `color` prop on `components/ui/badge.tsx`. This is the exception to
the one-hue rule in Â§1.1 â€” a badge may use the Tailwind palette so states stay
distinguishable. Fill is `{color}-200`, text is `{color}-700`, the dot is
`{color}-600`.

Presets: red, orange, amber, yellow, lime, green, emerald, teal, cyan, sky, blue,
indigo, violet, purple, and stone (the quiet default).

`customColor={{ bg, text, dot }}` is for a one-off that is not in that list. Any
CSS colour. Do not hand-roll a second pill.

`blur` tints the fill (hue at 80% plus `backdrop-blur-md`). `blur="dark"` is the
photo-card glass: `bg-ink/30`, `text-surface`, `backdrop-blur-md` â€” the same
fill as the photo menu button. On that glass the dot steps up to `{color}-300`
so it stays visible. Solid pills keep the `{color}-600` dot.

### 4.5 Property card

Photo leads. Full-bleed at the top of the card with the card's own radius on the
top corners, 4:3 aspect ratio, `object-cover`.

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ [Active]                 [â™¡] â”‚  compact overlay controls on photo
â”‚                              â”‚
â”‚         photo 4:3            â”‚
â”‚                              â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ 3 BHK Â· Andheri     â‚¹85 L    â”‚  ink / brand, tabular, right-aligned
â”‚ 1,450 sq ft Â· Semi-furnished â”‚  small, ink-muted
â”‚ ðŸ“ Mumbai                    â”‚
â”‚ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€    â”‚
â”‚ 2 requests Â· listed 4d ago   â”‚  small, ink-subtle
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

Price is `brand`, tabular figures, right-aligned on the same baseline as the title.

**Missing photo is a designed state, not a broken one.** Render a `surface-muted`
block at the same 4:3 ratio containing a prompt: `Add photos â€” listings with photos
get 5Ã— more interest`. Never a gray box, never a broken image icon.

### 4.6 Metric strip

Inset `surface-muted` row inside a card, 12px radius, two to three columns divided by
1px `border`. Label above at 11px `ink-subtle`, value below at 16px `ink`, tabular.
Used for loan breakdowns, property stats, deal summaries.

### 4.7 Stage / progress strip

Full-width `brand-deep` bar, 12px radius, showing pipeline position. Completed stages
carry a `brand` dot and white label; the current stage carries a `highlight` dot and
white label; future stages are `#7E9A8D` with no dot.

The broker dashboard status rail is the sole gradient exception. It uses a restrained,
lightened single-hue transition derived from `brand-deep`, `brand-ink`, and `brand`,
plus a coordinated green gradient border. It has generous horizontal padding and
semantic dots connected by low-contrast green rules. No other gradient colours or
decorative effects may be added to it.

On mobile this becomes horizontally scrollable stage tabs, not a compressed bar.

### 4.8 Empty states

An invitation, never an apology. Headline naming the space, one line of body, one
primary button.

- Owner, no properties: **Add your first property** Â· Takes about two minutes. Â· `[Add property]`
- Broker, no represented properties: **Browse available properties** Â· Owners in your area are listing now. Â· `[Browse properties]`
- Owner, no requests: **No broker requests yet** Â· Requests appear here when a broker wants to represent your property.

Never `Nothing here yet.` Never an illustration.

### 4.9 Logo

The mark is a rounded field with a house cut out of the centre and four
window squares inside the house. One fill, `currentColor` (the diagonal is
white at low opacity over that fill — a lighter tone, not a second hue).
Colour comes from the surface it sits on. The house is negative space, not a
second colour. The source art arrived as blue gradients; in the app it is
always recoloured to the green family below — never the source blue, never a
gradient. Placement rule: on light surfaces the mark is **always `brand`**;
on dark surfaces it is `highlight` (accent) or `canvas` (inverse).
`brand-ink` is never the placed mark on light — it is a dark field colour.

| Surface                      | Fill        | Use                                                                              |
| ---------------------------- | ----------- | -------------------------------------------------------------------------------- |
| `canvas` / `surface` (light) | `brand`     | Default, always on light. Headers, auth, wordmark. Same green as prices and nav. |
| `canvas`                     | `brand-ink` | Palette specimen only. Never place the mark in `brand-ink` on light.             |
| `surface`                    | `ink`       | Palette specimen only — placed mark on light is always `brand`.                  |
| `brand-deep` / `brand-ink`   | `canvas`    | Inverse on dark attention cards. Cream, not white.                               |
| `brand-deep` / `brand-ink`   | `highlight` | App icon, splash. Lime never sits on cream.                                      |
| `brand-soft`                 | `brand`     | Quiet chip. Profile, settings header.                                            |

Never `urgent` or `danger` on the mark. Those colours mean a deadline or a
destroy. Never rotate, outline, add a drop shadow, or sit it on a gradient.

Source files live in `public/logo/`. In the app, use `Logo` from
`components/shared/logo.tsx`. Switch colour with the `variant` prop:

| `variant` | Mark        | Wordmark | Surface                                                    |
| --------- | ----------- | -------- | ---------------------------------------------------------- |
| `default` | `brand`     | `ink`    | Light chrome, headers, auth — always `brand` mark on light |
| `inverse` | `canvas`    | `canvas` | Dark chrome, quiet                                         |
| `accent`  | `highlight` | white    | Dark chrome, the one that leads                            |

```tsx
<Logo />
<Logo variant="inverse" />
<Logo variant="accent" />
```

Minimum size 32px; below that the windows merge into the house. The product
name lives in `config/site.ts` only.

Favicons follow the **browser's** colour scheme, not the app's, and carry no
field of their own: a light browser gets the green mark
(`favicon-on-light.svg`) and a dark browser the cream mark
(`favicon-on-dark.svg`), both declared in `app/layout.tsx` with `media`. The
mark sits on whatever the tab strip paints behind it, so the house stays
negative space. Both files are the official mark at **full box size**: it fills
the icon edge to edge, panes included; only the 22% diagonal is dropped, so the
panes stay the single second tone. The full mark with the diagonal stays
everywhere else. `public/favicon.ico` covers the legacy path and
`ogently-apple-touch.png` the iOS one; iOS paints its own field, so the touch
icon keeps a brand-deep square with the highlight mark.

### 4.10 Input

One base-ui primitive, wrapped once in `components/ui/input.tsx`. Five
sizes (`xs` / `sm` / `default` / `md` / `lg`) off the same control-height
scale as buttons (Â§3.1a) â€” `control-xs` / `control-sm` / `control-md` /
`control-lg` / `control-xl`. Input `md`/`lg` and button `md`/`lg` share
those heights â€” `md` is the desktop tap-target, `lg` is the
primary-mobile-form size â€” an optional icon in either end slot, and
error/success/loading states that share one wiring instead of three.

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ ðŸ”  Search locality       âœ•  â”‚  start icon Â· value Â· clear
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ âœ‰ï¸  you@example.com       âœ“  â”‚  success â€” data-success, brand border
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ ðŸ‘¤  Broker name          â—Œ   â”‚  loading â€” Tailspin in the end slot
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚    395                    âš   â”‚  error â€” danger border + ring
â”‚ Enter a valid PIN code       â”‚  message region, danger text
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

Standard control radius (`rounded-control`), 2px `border-warm`, `surface` fill. Rest state
carries no shadow â€” `shadow-xs` is reserved for the rare case an input sits
directly on `canvas` rather than inside a card that already separates it.

**Icon slots.** `startIcon` and `endIcon` accept an `AppIcon` from
`components/shared/icons` (Tabler).
Only one thing occupies the end
slot at a time â€” `loading`, `success`, `clearable`, and `type="password"`
each claim it automatically, in that priority order, ahead of a plain
`endIcon`. Never render two end affordances at once.

**Error and success** are driven the same way `aria-invalid` already worked
on the bare shadcn primitive: pass `errorText` (a string, not a boolean) and
the border, focus ring, inline alert glyph, and the message region below the
field all switch together. `success` sets `data-success` and a `brand`
border plus a checkmark in the end slot â€” it is suppressed whenever the
field is also invalid, so a field never shows both signals. Success reuses
the existing `brand` token (the same green that marks "verified" elsewhere
per Â§1.3) rather than introducing a new colour.

**Loading** disables the field, sets `aria-busy`, and swaps the end slot for
the same `Tailspin` spinner as `components/ui/button.tsx` (`size="16"
stroke="2" speed="0.9" color="currentColor"`) â€” one spinner, one place,
never a second loader component.

**Helper and error text** live in one region below the field and swap in
place via `t-text-swap` (blurred rise, `--text-swap-dur`). The field
itself shakes once on the rising edge of `aria-invalid` (`t-input`
`.is-shaking`). Empty messages unmount with no height tween. Error text
also gets `role="alert"` so it's announced without the user having to
find it. While `loading`, helper copy uses `t-shimmer` so the in-progress
label stays alive without a second spinner.

**Password fields** get a reveal toggle in the end slot automatically â€”
`type="password"` is enough, no extra prop. **Clearable** fields
(`clearable`) get a `âœ•` once they have a value; both toggles are
`tabIndex={-1}` so they never enter the regular tab order ahead of the
field's own value.

Placeholder text is `ink-subtle`, sentence case, describes what to enter
(`Search locality`) rather than repeating a visible label (`Locality`).

### 4.11 Select

One base-ui primitive, wrapped once in `components/ui/select.tsx`. Compound
API: `Select` / `SelectTrigger` / `SelectValue` / `SelectContent` /
`SelectItem` (plus optional `SelectGroup`, `SelectLabel`, `SelectSeparator`).
The trigger uses the same five control-height steps, `rounded-control`, 2px
`border-warm`, and `surface` fill as Input (Â§4.10). Default trigger is 36px
(`control-md`); `lg` is 44px for primary mobile forms sitting next to an
Input of the same size.

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ ðŸ“  Andheri               â–¾  â”‚  start icon Â· value Â· chevron
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ ðŸ¢  Choose type           â–¾  â”‚  placeholder is ink-subtle
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ ðŸ“  Baner                 â—Œ  â”‚  loading â€” Tailspin replaces chevron
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚    Choose a locality      â–¾  â”‚  error â€” danger border + ring
â”‚ Choose a locality to continueâ”‚  message region, danger text
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

**Chevron owns the end slot.** `startIcon` is optional. `loading` disables
the trigger, sets `aria-busy`, and swaps the chevron for the same Tailspin
as Input and Button. Never add a second end icon.

**Error and success** on `SelectTrigger`: pass `errorText` and the border,
focus ring, shake, and message region switch together. `success` sets
`data-success` and a `success-mid` border; it is suppressed when the field
is also invalid.

**Popup** is `bg-surface`, `rounded-card`, `shadow-lg`, origin-aware via
`t-dropdown`. Highlighted items use `brand-soft` / `brand-text`. Never a
dark glass overlay. Keep the list as this compound select â€” do not flatten
to a native `<select>`.

### 4.11b Combobox

Filterable cousin of Select. One base-ui primitive, wrapped once in
`components/ui/combobox.tsx`. Compound API: `Combobox` / `ComboboxInput` /
`ComboboxContent` / `ComboboxList` / `ComboboxItem` (plus optional group,
label, separator, empty, chips). Visual tokens match Select exactly â€”
`rounded-control` input shell, five control-height steps, `startIcon`,
loading Tailspin, error/success message region, and a `bg-surface` +
`shadow-lg` + `t-dropdown` popup. Items use the same option styling as
`SelectItem`. Prefer Combobox when the list is long enough to type-filter;
short exclusive sets stay on Select or Radio.

### 4.12 Switch

One base-ui primitive, wrapped once in `components/ui/switch.tsx`. Binary
on/off preference â€” never a third state, never a substitute for radio when
there are three or more exclusive options.

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ SMS alerts                      (â—â”€) â”‚  label + hint Â· switch on the end
â”‚ Site-visit reminders                 â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

Two sizes: `sm` (dense filter rows) and `default` (preference rows). Track is
`rounded-full`. Checked fill is `brand` (pass brand utility classes at the
call site so it matches Checkbox/Radio). Unchecked track uses a warm neutral
border/fill, not a second brand colour.

Always pair with a visible label (`htmlFor`/`id` or a wrapping `<label>`).
Label sits on the start side; the control sits on the end. Disabled keeps the
current checked value visible â€” do not clear it. Thumb motion uses the
instant duration token; never a bouncy spring.

**Icon segmented toggle** (grid/list in screenshot) is not this control. Use
`components/shared/icon-segmented-toggle.tsx`: white pill, `border-warm`,
`p-1`, icon-only segments, active segment gets sliding `brand-soft` fill +
`border-brand`. `aria-pressed` per button; `role="group"` + `aria-label` on
the shell. Owner listings view toggle is the reference call site.

**Text segmented toggle** â€” same sliding highlight, text labels (Sale / Rent).
`components/shared/text-segmented-toggle.tsx`. Default: outer + active
segment `rounded-full`, equal-width segments. `size="sm"`: compact
`rounded-control` variant on property cards. Not for long option lists â€” use
radio option cards or a select.

### 4.13 Radio

base-ui Radio + RadioGroup, wrapped once in `components/ui/radio-group.tsx`.
Compound API only: `RadioGroup` owns the value, `RadioGroupItem` is the
16px circle. One exclusive choice from a short set.

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ â—‰  For sale     â”‚  â”‚ â—‹  For rent     â”‚  option cards â€” whole tile tappable
â”‚ Owner wantsâ€¦    â”‚  â”‚ Owner wantsâ€¦    â”‚  selected: brand border + brand-soft fill
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

Three layouts, same primitive:

| Layout       | When                                                          |
| ------------ | ------------------------------------------------------------- |
| Stack        | Short account-type / role lists                               |
| Grid         | 2â€“4 columns â€” furnishing, looking-for, deal extras        |
| Option cards | Default on property forms â€” label wraps the item, 44px tall |

Checked indicator fill is `brand`. Selected cards use `border-brand` +
`bg-brand-soft` + `text-brand-text`. Hover only shifts the border â€” no soft
fill until selected. Put `aria-invalid` on the group when a
required choice is empty â€” not on every item. Circle geometry stays
`rounded-full`; never restyle a radio into a checkbox look. Multi-select is
Checkbox; binary on/off is Switch.

### 4.14 Tooltip

base-ui Tooltip, wrapped once in `components/ui/tooltip.tsx`. Short
hover/focus hint for icon-only controls and truncated labels â€” never the only
label for a primary action.

```
â”Œâ”€â”€â”€â”€â”
â”‚ ðŸ”” â”‚ â† hover/focus
â””â”€â”€â”€â”€â”˜
   â–¼
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ Send the owner a reminderâ”‚  body-xs Â· border-warm Â· shadow-sm
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

Compound API: optional `TooltipProvider` on a tree, then `Tooltip` +
`TooltipTrigger` + `TooltipContent`. Default side is `top` with an 8px gap;
open delay 80ms (intent), close immediate. Motion is `.t-tooltip` in
`app/transitions-dev.css` â€” fade + scale, faster on leave.

Copy stays short and plain (no full stop on a fragment). Keyboard shortcut
hints use `ShortcutTooltip` from `components/shared/shortcut-tooltip.tsx` (or
`Kbd` / `KbdGroup` inside content) so keys match the registry in
`docs/SHORTCUTS.md`. Prefer a visible label on mobile â€” tooltips assist
desktop, they do not replace affordance.

**Touch: Tooltip vs InfoTip.** Base UI tooltips never open on touch. Pick by
what the trigger does on click:

| Trigger                                                          | Use                                          | Phone behaviour                        |
| ---------------------------------------------------------------- | -------------------------------------------- | -------------------------------------- |
| Button, link, chip, menu, toggle — anything that acts on click   | `Tooltip`                                    | No tip; the tap runs the action        |
| Sits inside a clickable card / row (the tap belongs to the card) | `Tooltip`                                    | No tip; the tap opens the card         |
| Does nothing on click — price, avatar, badge, status, info icon  | `InfoTip` (`components/shared/info-tip.tsx`) | Tap opens; tap outside / Escape closes |
| Disabled button whose tip explains why                           | `InfoTip` on a wrapper `span`                | Tap opens the reason                   |

`InfoTip` looks and times exactly like `Tooltip` (hover on desktop), is built
on Base UI Popover, and stops the tap reaching a parent card. Never put it on
a trigger that already acts on click — a tap there must run the action, not
open a hint.

### 4.15 Tabs

Surface-pill controls share `SlidingTabs` from
`components/shared/sliding-tabs.tsx`. Pass `height` for the full bar height
(default 36 design pixels), optional option `count`s, and `stretch` when needed.
The Tabs catalog demonstrates the common component at 36, 44, and 52px. Use a
taller bar where tabs are the primary navigation. For compact filters, keep
labels and counts reachable at narrow widths and larger text settings.

base-ui Tabs, wrapped once in `components/ui/tabs.tsx`. Peer views and section
chrome â€” not binary form choices (those are `TextSegmentedToggle` /
`IconSegmentedToggle`).

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ [ Full details ] Quick add  â”‚  surface-muted track Â· sliding surface pill
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

Compound API for product screens can still use base-ui `Tabs` + `TabsList` +
`TabsTrigger` (+ `TabsContent`). The design-system reference motion is
**transitions.dev 16-tabs-sliding**: `.t-tabs` / `.t-tabs-surface` /
`.t-tabs-pill` in `app/transitions-dev.css`. JS measures the active tab;
CSS tweens `transform` + `width` (or `height` when vertical) with
`--tabs-dur` / `--ease-smooth-out`.

**One visual style:** `surface-muted` track; active pill is `surface` +
`border-border-warm` + `shadow-sm` + `ink` text. No brand / brand-soft fill on
the pill. Panel swaps use `.t-tabs-panel` (soft rise + fade). Prefer two or
three tabs. Stage rows on mobile scroll horizontally with count badges.
Minimum tap target 44px. `prefers-reduced-motion` snaps with no tween.

Standalone page-view chips (Visits, Pipeline, Contacts/Owners, listings, and
requests) use `filterChipClassName` from `components/shared/filter-chip.tsx`.
Both states retain the white `surface` fill. Inactive chips use `shadow-sm`;
active chips use `shadow-md` for clearer elevation. Selection uses
the `brand` border, `brand-text` label, and tinted count badge. Hover changes
only the border to light gray (`ink/25`), preserving the white fill and each
state's shadow. Filter and sort chips sharing this helper follow
the same treatment.

### 4.16 Dialog

base-ui Dialog, wrapped once in `components/ui/dialog.tsx`. Focused task or
confirmation on top of the page â€” not a second page, not a toast.

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ Title                      [Ã—]  â”‚
â”‚ Short description               â”‚
â”‚ Body                            â”‚
â”‚              Cancel  Save note  â”‚  right-aligned Â· auto width
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

Compound API: `Dialog` + `DialogTrigger` + `DialogPopup` (+ `DialogHeader` / `DialogFooter` /
`DialogTitle` / `DialogDescription` / `DialogClose`). This API is the internal
foundation. All product modals, including filters, confirmations, photo cropping,
and fullscreen editors, use `AppModal` or `ConfirmDialog`. Photo lightboxes keep
their specialized viewer. Do not compose the primitive directly in feature code
or use browser-native alerts or confirmations. Product screens use
`AppModal` from `components/shared/app-modal.tsx` â€” same visual system: one
`bg-surface` shell, content-height (`max-block` not forced full viewport), full-width
header/footer dividers, quiet close. `AppModalFooter`: ghost cancel + default
primary, `Button` `size="default"`, auto width, right-aligned.

All dialog chrome uses `AppModalHeader` and `AppModalFooter`, backed by the
compound header/footer primitives. Descriptions, extra controls and editor
toolbars belong in the shared header. Use the shared footer for confirmations,
form actions, loading states, contact links and multiple actions; do not create
separate header/footer shells in feature code.

`AppModal` scrolls its body natively by default while the header and footer stay
visible. Its footer owns the divider and equal vertical padding, including room
for the dialog rim and phone safe area. Keep action components inside `footer`
free of extra borders or padding. Custom working surfaces with their own scroll
viewport use `scrollBody={false}`; an embedded action bar uses
`AppModalFooter standalone` to receive the same footer chrome.

**Surface:** `rounded-card`, `border-border-warm`, `bg-surface`, `shadow-xl`.
Backdrop is `bg-ink/50` + light blur. Motion is transitions.dev **06-modal**:
`.t-modal` / `.t-modal-backdrop`. Prefer `sm` or `md` on phones; override
height via `className` only for working surfaces (chat, long forms).

Mobile bottom drawers use full-width section dividers and the shared
`--dialog-divider` colour from the drawer header. Keep action content padded,
but extend group, tab and footer separators to the surface edges. Panels with
their own insets (notifications) use `MobileActionDrawer edgeToEdge` so padding
does not shorten their dividers. Nested drawers retain their own dimmed, blurred
backdrop over the parent dialog; the shared dialog backdrop must render when nested.

Copy follows `docs/MESSAGES.md`. Destructive confirms use
`Button variant="destructive"`. Never open a dialog for information the user
did not ask for.

### 4.17 Avatar

base-ui Avatar, wrapped once in `components/ui/avatar.tsx`. Circular face for
a person â€” photo, initials, or a status badge. Not a logo mark, not a property
thumbnail.

```
â”Œâ”€â”€â”€â”€â”
â”‚ PS â”‚  rounded-full Â· size-10 default Â· ring-border-warm Â· shadow-xs
â””â”€â”€â”€â”€â”˜
```

Compound API: `Avatar` + `AvatarImage` + `AvatarFallback` (+ `AvatarBadge` /
`AvatarGroup` / `AvatarGroupCount`). Sizes: `sm` 32px, `default` 40px, `lg`
48px. Frame: `bg-surface`, `ring-1 ring-border-warm`, `shadow-xs` (depth without
a heavy drop shadow).

Product screens use `UserAvatar` from `components/shared/user-avatar.tsx` â€”
photo when present, then `avvvatars-react` placeholders: `shape` (default) or
`character` (initials). Extra sizes: `xxs` 20px and `xs` 32px for dense
pipeline rows; product `md` 40px, `lg` 56px for headers. Overlapping faces use
`AvatarStack` (tooltips + `+N` overflow) or compound `AvatarGroup` for short
static lists â€” stack faces keep a `ring-surface` so they separate on overlap.

Always pass a real name for alt text and fallbacks. Face stays a circle â€”
never a rounded square. Do not edit `components/ui/avatar.tsx` for one-offs;
pass `className` or wrap in `components/shared/`. Only avatar library:
`avvvatars-react` (no boring-avatars or other generators).

### 4.18 Checkbox

One base-ui primitive, wrapped once in `components/ui/checkbox.tsx`.
Multi-select and consent â€” never a substitute for Radio (one exclusive choice)
or Switch (binary preference).

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ â˜‘  Morning Â· 9â€“12           â”‚  option card â€” whole tile tappable
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
  â˜  I agree to shareâ€¦           stack â€” label beside the box
```

Fixed 20px square, `rounded-sm` (6px). Unchecked: `bg-surface` +
`border-border-warm`. Checked and indeterminate: `brand` fill + white mark
(check or dash). Focus ring snaps in â€” no fade. Invalid uses `danger-mid`
border.

Three layouts, same primitive:

| Layout        | When                                                        |
| ------------- | ----------------------------------------------------------- |
| Stack         | Consent lines, reminders, short multi-select lists          |
| Option cards  | Filter sheets (time of day, amenities) â€” 44px tap height  |
| Indeterminate | Parent of a partial group only â€” never a third preference |

Always pair with a visible label (`htmlFor`/`id` or a wrapping `<label>`).
Selected cards use `border-brand` + `bg-brand-soft` + `text-brand-text`.
Hover only shifts the card border. Motion is `.t-check` from transitions.dev
25 (`app/transitions-dev.css`) â€” box fills (`--check-box` 150ms), then the
check stroke-draws (`--check-draw` 350ms); uncheck reverses in
`--check-uncheck` (150ms). Path stays mounted so a mid-draw uncheck reverses
cleanly. No bouncy spring.

### 4.19 Date picker

Use `AppDatePicker` for date fields. It opens a popover on desktop and a
bottom drawer on mobile. `AppDateTimePicker` and inline date filters reuse
`AppDateCalendar`. Value in state / forms is `yyyy-MM-dd`; the trigger always shows
`dd/mm/yyyy` via `formatDateIn` â€” never month-first `en-US` formatting.
Empty placeholder is `Pick a date`.

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ 18/08/2026              ðŸ“…   â”‚  filled â€” calendar icon on the end
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ Pick a date             ðŸ“…   â”‚  empty â€” placeholder is ink-subtle
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
         â”Œ <  Sept â–´â–¾  2026 â–´â–¾  > â”
         â”‚ Su Mo Tu â€¦               â”‚  Button nav Â· Select month/year
         â”‚  Â·  Â· 15  â€¦              â”‚  selected = brand fill circle
         â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

Same five control-height steps as Input and Select (`xs`â€“`lg`). Default is
`lg` (44px / `control-xl`) for primary mobile forms â€” the listing
"Available from" field is the reference call site. Trigger uses
`rounded-control`, 1px `border-warm`, `surface` fill; open state sets
`border-ring` via `aria-expanded`. Calendar icon (not a chevron) owns the
end slot; the date string sits on the start.

The desktop popover is compact and uses `bg-surface`, `rounded-card`,
`border-warm`, and `shadow-lg`. The mobile drawer centres seven equal day
columns and uses 44px-high day and navigation targets. The shared caption uses
`IconButton` for previous and next month and custom `Select` menus for month and
year. The selected day uses a `brand` circle with `surface` text. Today uses a
`brand-soft` circle when unselected.

Pass `invalid` when validation fails â€” error copy lives under the field
(with the form's `FieldError`), not inside the popover. Always pair with a
visible label (`htmlFor` / `id`).

---

## 5. Layout

### 5.1 Mobile is the design, desktop is the adaptation

Every screen is composed at 360px as a single scrolling column, then widened. Do not
design a three-column grid and try to stack it afterwards â€” the priority order comes
out wrong every time.

Order on mobile is strict priority order: what the user must act on sits above the
fold. On the owner dashboard that is pending representation requests. On the broker
dashboard it is today's site visits.

### 5.2 Breakpoints

|         | Width        | Columns | Nav                 |
| ------- | ------------ | ------- | ------------------- |
| Mobile  | <768px       | 1       | Bottom bar, 5 items |
| Tablet  | 768â€“1023px | 2       | Bottom bar          |
| Desktop | â‰¥1024px    | 3       | Top bar             |

Content max-width 1280px, centred, 16px page gutter on mobile and 32px on desktop.

### 5.3 Bottom navigation

Five items, fixed, `surface` background with a top `border`. Home Â· Properties Â·
Contacts Â· Visits Â· Profile. Active item is `brand`; inactive is `ink-subtle`. Icon
above a 11px label. Height 56px plus `env(safe-area-inset-bottom)`.

Owners and brokers get different middle items. The bar itself never changes shape
between roles.

### 5.4 Pipeline on mobile

A six-column drag board does not fit a phone. On mobile the pipeline is horizontally
scrollable stage tabs with a count badge, a vertical list of contact cards below, and
a **Move to next stage** button on each card. Kanban with drag-and-drop is desktop only.

### 5.5 Loading

Skeletons matching the real layout â€” a card skeleton with a photo block and two text
bars, not a spinner and not a blank screen. Skeleton fill is `surface-muted` with a
subtle pulse, wrapped in `@media (prefers-reduced-motion: no-preference)`.

### 5.6 List filter chrome â€” marketplace band vs Filters sheet

Product rule (also in `AGENTS.md`): **same filter language, different chrome.**

**Marketplace browse** (broker Owner listings / property pool) is the only list that
gets the multi-segment **top search band**:

- Where Â· Looking for Â· Budget Â· Area Â· Category Â· Property type (global dims only)
- Band commits on menu close; Reset clears band only
- Second row: **Filters** (Advanced â€” BHK / furnishing / ready-to-move when they
  apply; listed age, commission) Â· quick chips Â· search Â· sort

Reference implementation: `features/properties/owner-listings/`
(`owner-listings-search-band.tsx`, `owner-listings-filter-sheet.tsx`,
`owner-listings-quick-chips.tsx`).

**Every other property-related list** (My Deals, Your listings, Pipeline, Visits,
and owner mirrors) is a normal / CRM page:

- Use a **Filters** button that opens a sheet (or equivalent dense toolbar)
- Include **only** the dimensions that page needs â€” often sale/rent + search +
  sort, plus job-specific tabs/chips (status, stage, date range, buyer/owner)
- Do **not** paste the six-segment marketplace band onto these screens

Why: the band signals â€œbrowse a large unknown pool.â€ Putting it on inventory and
pipeline screens makes every page feel like a marketplace, crowds the 360px
first viewport, and duplicates controls brokers will not use on small lists.

When adding filters to a new list: ask â€œis this marketplace discovery?â€ If no â†’
Filters sheet / toolbar, not the Owner listings band.

### 5.7 Conditional property filters (match Add Property)

Product rule (also in `AGENTS.md`): **filter controls are condition-based.**

The Add Property wizard already decides which fields exist for a given category /
property type / listing-for via:

- `lib/visibility/derive.ts`
- `lib/visibility/rules.ts` (`FIELD_RULES`)

List and marketplace filters must follow the **same visibility**. Example: user
selects land / plot â†’ **do not show BHK**, furnishing, bathrooms, parking, floor,
or ready-to-move. Hide the control and **clear** its value so it cannot keep
narrowing results invisibly.

| Rule                   | Detail                                                                       |
| ---------------------- | ---------------------------------------------------------------------------- |
| Hide, donâ€™t grey out | Irrelevant dims leave the band / sheet entirely                              |
| Clear on hide          | Changing category/type/Looking for strips now-invalid filter keys            |
| One matrix             | Reuse form derive/rules (or a shared helper) â€” no second hard-coded matrix |
| Options follow parent  | Property types limited by category; budget steps by sale vs rent             |

Canonical examples live in `AGENTS.md` â†’ â€œUI conventions (conditional property
filters)â€. When adding a new filter dim, check whether `FIELD_RULES` hides the
matching form field for some selections â€” if yes, the filter must hide too.

---

### 5.8 Property details: scoped presentation

Loading placeholders reuse the live header, carousel slide widths/heights, controls,
content and rail classes. Public and authenticated route fallbacks share those
placeholders; the public masthead stays mounted in both states. Keep animation
decorative and respect reduced motion. Photos retain their frame while decoding;
buyer loading reserves an avatar row and attach-action slot. Carousel progress
updates stay in the controls component, and parallax batches geometry reads before
transform writes in animation frames. Loading changes must preserve loaded styling.

Public shared links (`/property/:id`) reuse the detail content, full-width gallery
and compact price card. They serve buyers and tenants without requiring sign-in.
Use the actual property title and sale/rent/sold status, a quiet logo masthead,
and guidance to reply to the sender for questions or viewings. Do not show CRM
actions, attached buyers, representation states or commission information. Only
show the public API's listed-by identity; never fetch private contact details.
The location section shows the public area and refers exact-address requests to
the sender. Sold and unavailable links explain the state without a signup prompt.

The property-detail routes use the user's pinned Airbnb reference for composition
within the existing app identity. They keep the portal's warm canvas and surface
language so moving from Owner listings or My Deals into a property feels continuous.

- Use a centred 1120px container. Put the property title, location and status above
  the gallery, then place details in one white surface card and actions in matching
  rail cards. Group sections with generous spacing rather than horizontal rules.
  Keep the established fonts, green actions, icons, canvas and global tokens. Reuse
  shared Button and Badge components for actions and explicit status labels.
- Adapt the gallery to the actual photo count, with a 432px maximum height on
  larger screens and one 4:3 photo on phones. Round each photo individually using
  the control-radius token. Four photos use a large left image and three right
  tiles over two rows, with the lower tile spanning the right column pair.
  Use real listing photos, a deliberate missing-photo state, and a full-screen
  gallery with keyboard navigation, Escape dismissal and focus restoration.
  Do not add generated listing imagery.
- On desktop, pair the broad detail column with a sticky 350px price/action rail;
  the rail narrows to 310px on tablet and stacks below the details on phones.
  Phone utility controls have at least 44px targets; primary actions use 44px.
  Below 768px, the fixed price/action bar replaces portal bottom navigation and
  accounts for the safe-area inset. The surrounding portal otherwise stays intact.
- Preserve three action contexts: owners manage publication and broker requests;
  brokers viewing owner supply request representation, answer invitations or open
  approved deals; brokers viewing custom inventory edit it and contact the linked
  owner. Owner-supply contact details and exact address remain consent-gated until
  representation is approved. Approval carries the property into the CRM without
  manual re-entry.
- Listing asks use `PriceWithCommission` with the correct audience, including the
  fixed phone bar. Detail facts reuse `derive` and `FIELD_RULES` through
  `property-detail-facts.ts`; show only applicable, API-supplied facts with Tabler
  icons. Facts and sections have no divider lines. Category, state, unit/street,
  property age, condition and carpet area render only when the API supplies them;
  accepted brokers come from the representation API. Costs, availability and
  suitable-use details appear only when supplied and applicable. Preserve missing
  parking/furnishing as missing rather than guessing. Keep location textual and
  media links data-driven. Do not fabricate maps, reviews, booking calendars,
  people, amenities or property claims from the reference.

Source: `features/properties/property-detail/` and
`features/properties/owner-listings/owner-listing-detail-page.tsx`. The surface
brief records verification status separately; this section does not imply visual
verification.

---

## 6. India formatting

These are display rules and are non-negotiable â€” a price rendered as `4500000` is a
bug, not a style preference.

| Thing                    | Format                        | Example           |
| ------------------------ | ----------------------------- | ----------------- |
| Price â‰¥ 1 crore        | `â‚¹X.XX Cr`                  | `â‚¹1.25 Cr`      |
| Price 1 lakh â€“ 1 crore | `â‚¹XX L`                     | `â‚¹85 L`         |
| Price < 1 lakh (rent)    | `â‚¹XX,XXX` Indian grouping   | `â‚¹45,000`       |
| Rent                     | append `/mo`                  | `â‚¹45,000/mo`    |
| Area                     | `X,XXX sq ft` Indian grouping | `1,450 sq ft`     |
| Date                     | `dd/mm/yyyy`                  | `18/08/2026`      |
| Date, conversational     | `18 Aug` or `Today, 9:30 AM`  |                   |
| Phone                    | `+91 XXXXX XXXXX`             | `+91 98765 43210` |
| PIN code                 | 3–10 letters / digits         | `400001`          |
| Configuration            | `X BHK`, never `X bedroom`    | `3 BHK`           |

One rupee helper formats all of these. It lives in `lib/format.ts` and no component
formats currency inline.

Price inputs show the readable form beneath the field as the user types:
typing `8500000` displays `â‚¹85 L` below it.

Locale for `Intl` calls is `en-IN`. Currency is `INR`. There is no `en-US` and no
`USD` anywhere in this codebase.

---

## 7. Language in the interface

Users are not technical and many are reading their second or third language. Plain
words, short sentences, sentence case everywhere.

| Do not write                           | Write                                               |
| -------------------------------------- | --------------------------------------------------- |
| Request to represent                   | Ask to sell this property                           |
| Representation approved                | You approved Rajesh                                 |
| Pending representations                | Brokers waiting for your answer                     |
| Submit                                 | Send request                                        |
| Error: failed to save                  | Couldn't save. Check your connection and try again. |
| Property listing created successfully! | Property added                                      |

No exclamation marks. No "please". No "simply", "just", or "easy". No first person â€”
the interface is the product speaking, not a person.

Actions keep the same name through the whole flow. A button that says **Approve**
produces a confirmation that says **Approved**, and a history entry that says
**Approved**.

---

## 8. Anti-patterns

Things that will be rejected in review:

- Pure white page background, or a cool gray canvas
- A second brand hue on links, charts, or buttons. Badge colour is the exception in Â§4.4
- A shadow that isn't one of the five ink-tinted `--shadow-*` tokens (no default browser
  shadow, no pure-black shadow, no shadow on a dark attention card)
- Stacking more than one shadow step on the same element
- Gradients anywhere except the documented broker dashboard status rail, including on photo overlays
- Orange used decoratively rather than for a deadline
- Lime appearing more than once per card, or as text on a light surface
- `rounded-full` on a button, filter chip, input, or tab without a documented circular purpose. Badges are pills â€” see Â§4.4
- Title Case or ALL CAPS outside the eyebrow label
- Arbitrary spacing values (`p-[13px]`, `gap-[7px]`)
- Emoji in production UI
- A tap target under 44px on mobile
- Currency formatted with `en-US`, or the string `USA` anywhere
- A spinner where a skeleton belongs
- An input showing both an error and a success signal at once, or two end-slot
  affordances stacked (e.g. a clear button next to a loading spinner)
- An empty state that says "No data"
- Meaning carried by colour alone with no text label
- Desktop-first layouts that stack awkwardly instead of being composed mobile-first
- The Owner listings marketplace **top search band** copied onto My Deals, Your
  listings, Pipeline, Visits, or other CRM/inventory lists â€” those use a
  **Filters** sheet / dense toolbar instead (see Â§5.6)
- Property filters that stay visible when they cannot apply (e.g. BHK on land /
  plot) â€” hide and clear per Â§5.7 / Add Property `FIELD_RULES`
