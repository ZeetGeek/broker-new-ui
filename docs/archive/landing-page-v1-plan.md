> **Archived (2026-12-23).** Plan for the first landing page. That page now lives at
> `/landing-backup` and `/` is being rebuilt from scratch. Not a current rule.

# Landing page plan

Plan for the public page at `/`. Planning only: no code has changed. It builds on
the existing hero and follows `docs/DESIGN.md`, `docs/PERFORMANCE.md`,
`docs/MOTION.md` and `PRODUCT.md`.

## 1. Where we start

`/` today is one full-screen hero (`features/marketing/home-hero.tsx`):

- Dark `brand-ink` background with a poster image. A looping video plays on desktop only.
- Rotating two-line headline: "One place for your property listings / client records / site visits / ongoing deals."
- One Highlight CTA, "Create broker account", plus a three-item feature row, a footer and social icons.

It does its job but is a single screen. It has no proof of the product, no explanation
of how it works and no second chance to convert after the first scroll.

## 2. Goal and audience

**One goal:** a broker taps "Create broker account" (`/register?portal=broker`).
Secondary: existing users tap "Log in".

**Audience:** Indian real estate brokers, non-technical, often reading in a second or
third language, on a cheap Android phone over 4G, sometimes outdoors. Design at 360px
first. Desktop is the adaptation.

**Phase:** the launch is broker-only (`FEATURE_PLATFORM_OWNER` is off, owners are not
open). The page speaks to brokers only and does not mention owner signup or the owner
marketplace. It must never promise something the app does not do yet.

## 3. Content rules (from the product docs)

Do not put any of these on the page until the product team decides:

- Price, "free" or a trial. What "free" means is an open decision.
- Testimonials, user counts, ratings, reviews, awards or customer logos. None exist.
- WhatsApp automation, in-app chat, payments, AI features, team management. All deferred.
- Pipeline stage names or the stage count. Open decision.
- A final product name. Use `APP_NAME` everywhere. Never hard-code "Ogently".

Copy rules: plain words, short sentences, sentence case, no exclamation marks, no
"simply / just / easy", no first person. Use "Client", not "Customer" or "Lead". Do not
show internal terms such as "representation".

## 4. Page structure

Mobile order is also priority order. Every section after the hero is a server component.

| #   | Section             | Job                             | Content                                                                                                                          |
| --- | ------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Hero (keep)         | State the product, give the CTA | Existing headline, lede, CTA. Add a real product screenshot below the CTA on mobile so the first scroll shows the app.           |
| 2   | What you get        | Show the four jobs              | Four cards: Property listings, Client records, Site visits, Deals. One real screenshot each, one plain sentence each.            |
| 3   | A day on your phone | Show the site-visit workflow    | Two-tone headline. Steps: see today's visits, navigate to the property, call the owner or client, log the outcome.               |
| 4   | How it starts       | Lower the effort to begin       | Three steps: create an account, add your listings and clients, book visits and track deals. Each with an icon from the registry. |
| 5   | Common questions    | Remove the last doubts          | Four to five plain questions. Blocked items are listed in section 9.                                                             |
| 6   | Final CTA           | Convert after the scroll        | Dark `brand-deep` band, headline, one Highlight button.                                                                          |
| 7   | Footer              | Trust and links                 | `APP_NAME`, copyright, Log in, Terms, Privacy. Hide the social icons until real URLs exist (today they are `#` links).           |

Sticky header: keep the logo with "Log in" and "Get started". It must stay at least 44px
tall and stay readable over both the dark hero and the cream sections.

## 5. Visual direction

Use the existing system. Do not invent a landing-only style.

- **Colour:** warm `canvas` (#EFEAE0) for most sections, `brand-ink` for the hero,
  `brand-deep` for the final band. Mid `brand` for small emphasis. No second hue.
- **Buttons:** Highlight only on dark sections. Accent (`brand` fill) is the marketing
  button on cream sections. One of each per viewport.
- **Headlines:** two-tone, first clause `ink`, second `ink-muted`, both ending in a full
  stop. Example: "Listings, clients and visits. All in one place." Use `.h1` for sections and
  `.display-2` for the hero. Use `.eyebrow` for small labels.
- **Cards:** `surface` on `canvas`, tokens for radius and the five ink-tinted shadows only.
- **Imagery:** real screenshots from the app in Test Lab sample mode, framed at 360px
  width. Do not use stock photos and do not fabricate data in them. Sample names and
  prices in screenshots must look obviously generic.
- **Icons:** only through `components/shared/icons.tsx`.
- **No** gradients, emoji, uppercase outside eyebrows, or `rounded-full` buttons.

## 6. Layout

- 360px single column. 16px gutter on mobile, 32px from 1024px. Content max-width 1280px.
- Section spacing 48px mobile, 96px desktop, using spacing tokens only.
- From 1024px, sections 2 to 4 become two columns (text and screenshot), alternating sides.
- No horizontal scroll at 360px. Screenshots scale down. Do not crop critical UI.
- Cards and buttons keep 44px minimum touch targets.

## 7. Motion

Follow `docs/MOTION.md`: motion explains a state change or it is cut.

- Keep the rotating headline as it is. It already stops under `prefers-reduced-motion`
  and while the tab is hidden.
- No scroll-jacking, parallax or autoplay carousels.
- Optional: a single fade-up on section entry using `--duration-base`, transform and
  opacity only, off under reduced motion. Skip it if it costs frames on a low-end phone.
- Video stays desktop-only with `preload="none"`.

## 8. Performance, SEO and accessibility

Budget: LCP at or under 2.5s and CLS at or under 0.1 on a Moto G-class phone with
throttled 4G. Landing client JS should stay well under the 150 KB gzipped page budget.

- **Server-render the content.** Today `HomeEntry` (`features/marketing/home-entry.tsx`)
  shows only a skeleton until the auth store hydrates, so signed-out visitors get no
  landing HTML on first paint. Change it to always render the children and redirect signed-in
  users from an effect. Logged-in visitors may see the page for a moment before the redirect.
  Decide whether that is acceptable.
- **Indexing.** `app/layout.tsx` sets `robots: { index: false }` for the whole site. If the
  landing page should be found in search, `/` needs its own `robots` metadata, plus a
  description, Open Graph image, `app/sitemap.ts` and `app/robots.ts`. This is a launch decision:
  the onboarding is manual and from personal contacts, so non-indexed may be intended.
- **Images:** webp or avif through `AppImage`, each screenshot at or under 200 KB, with
  `sizes` set. Only the hero poster is `preload`.
- **Existing hero conflict:** the hero uses a gradient overlay and progressive blur on a
  photo. `docs/DESIGN.md` section 8 lists gradients on photo overlays as an anti-pattern.
  Decide whether to document this as an exception or switch to a flat `brand-ink` overlay.
- **Accessibility:** one `h1`. Logical heading order. Visible focus rings. High-contrast text
  for outdoor use. Meaning never by colour alone. Alt text on screenshots that describes
  what the screen shows.

## 9. Open decisions and blockers

These need an answer from the product owner before the matching section ships.

1. Price or "free": decides whether a cost question appears in the FAQ.
2. Terms and Privacy pages do not exist. They are needed before a public launch that collects
   sign-ups.
3. Official social profile URLs. Until then, hide the social icons.
4. Pipeline stage names and count. Until then, the Deals card describes the idea without stage names.
5. Index the landing page in search, or keep it unlisted for the manual-onboarding phase?
6. Final product name and domain. Affects metadata, the Open Graph image and the logo.
7. Who captures the screenshots, and from which sample-data scenario in Test Lab.

## 10. Build order (smallest first)

1. Fix `HomeEntry` so the children render on the server. Add landing metadata. Both are needed
   before any new section is worth measuring.
2. Capture and optimize four screenshots.
3. Add sections 2 and 3, then 4, 5 and 6. Compose them in `app/page.tsx`, each as a server
   component in `features/marketing/`.
4. Footer links once Terms and Privacy exist.
5. Check at 360px, 768px and 1280px. Run the Lighthouse mobile profile with throttling. Run
   `npm run check`.

## 11. Out of scope

Owner-facing content (until the owner phase opens), pricing page, blog, buyer-facing pages, multi-language switcher, chat widget, cookie or
analytics tooling, and any AI or WhatsApp promotion.
