# Ogently

> **Read this file first.** It is the single entry point for every AI coding
> tool (Claude Code, Codex, Cursor, Copilot, Gemini, and others) and for humans.
> It says what the product is, what phase we are in, and the rules that apply to
> every task. Longer detail lives in `docs/`. The map is below.

The product name is **Ogently**. In code, always use `APP_NAME` from
`config/index.ts` (UI copy, page titles, social previews). Never hardcode it.

---

## Current phase: Phase 1 — Broker CRM only

| Phase       | What ships                                                         | Status      |
| ----------- | ------------------------------------------------------------------ | ----------- |
| **Phase 1** | A CRM for brokers: listings, clients, visits, pipeline, tasks, earnings | **Current** |
| **Phase 2** | Owners join. Owners and brokers collaborate on the same property    | Not started |

In Phase 1, **only brokers sign up**. Owners are contacts a broker keeps, not
users. The owner portal, marketplace, and representation flows already exist in
code but stay **off** behind `FEATURE_PLATFORM_OWNER` (`config/index.ts`).
Keep that code working and gated; do not delete it; do not advertise it.

Full detail, scope tables, and rules: **`docs/PHASES.md`**.

---

## Where to read more

Read the matching doc **before** that kind of work. Full index: `docs/README.md`.

| Doc                         | Read before…                                                  |
| --------------------------- | ------------------------------------------------------------- |
| `docs/PHASES.md`            | Deciding whether something is in scope right now              |
| `docs/APP-OVERVIEW.md`      | Getting oriented in the product and this repo                 |
| `docs/STRUCTURE.md`         | Creating any file or folder                                   |
| `docs/DESIGN.md`            | Colour, type, spacing, layout, components, filters            |
| `docs/DESIGN-SYSTEM-SYNC.md`| Adding or changing tokens, fonts, shadows                     |
| `docs/REUSE.md`             | Choosing tokens vs utilities vs shared components             |
| `docs/NAMING.md`            | Naming files, ids, types, API fields                          |
| `docs/PERFORMANCE.md`       | Fetching, caching, lists, images, `"use client"`              |
| `docs/MOTION.md`            | Animation, hover, tap, focus                                  |
| `docs/MESSAGES.md`          | Errors, validation, success copy, jargon                      |
| `docs/EMPTY_STATES.md`      | Empty views                                                   |
| `docs/LOADING.md`           | Skeletons, spinners, pending buttons                          |
| `docs/SEO.md`               | Anything under `app/`: metadata, indexing, JSON-LD            |
| `docs/SHORTCUTS.md`         | Keyboard shortcuts                                            |
| `PRODUCT.md`                | Design work with the impeccable skill (brand, users, principles) |

If a doc and this file disagree on product or scope, **this file wins**. On
implementation detail, the doc wins. If you find a conflict, fix it or flag it.

---

## What this platform is

A real estate CRM and marketplace for a **global audience**, connecting two
sides of a property deal in one system:

- **Owners** — property owners and builders who have property to sell or rent
- **Brokers** — real estate agents and agencies who find buyers/tenants

Most existing products do only one of these. Listing portals hold owner supply
but give brokers no pipeline. Broker CRMs give a pipeline but the broker must
type in every property by hand. This platform connects the two.

We get there in two steps: Phase 1 makes the broker side excellent on its own;
Phase 2 connects owners to it.

---

## The core loop (the full product, Phase 2)

```
Owner lists a property
  → Broker browses the live property pool
  → Broker sends a "request to represent"
  → Owner approves or rejects
  → On approval, the property lands in the broker's CRM pipeline automatically
  → Broker works the deal to close
```

The critical property of this loop: **no manual re-entry anywhere.** The
property is entered once, by the owner, and flows into the broker's pipeline
on approval. If a change would force a broker to retype property data, that
change is wrong.

The approval step is consent-gated and **bidirectional** — an owner can also
invite a specific broker, not only wait for requests.

In Phase 1 the broker enters their own listings. Build those screens so the
same pipeline later accepts owner-supplied properties without a rewrite.

---

## Roles — there are only TWO

**Owner** and **Broker**. That is the complete list.

There is **no** admin role, **no** agency role, and **no** team-member role.
If a feature seems to need one, it does not — re-read this section.

Account type is a **flag on the account**, not a role:

| `account_type` | Chosen at signup as                    | Can manage a team? |
| -------------- | -------------------------------------- | ------------------ |
| `individual`   | Independent Owner / Independent Broker | No                 |
| `organization` | Builder Company / Broker Agency        | Yes                |

Organization accounts can create and manage a **team** — add members, set
configurable access, define assignment rules, suspend or remove members. Team
members sit **under** the organization account. They are still just Owner or
Broker; being on a team is not a third role.

In Phase 1 only the broker options are offered at signup.

---

## Domain vocabulary

Use these exact terms. They mean specific things.

| Term                     | Meaning                                                                                                              |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| **Representation**       | The consent-gated relationship between an owner and a broker for a specific property. Created by request + approval. |
| **Request to represent** | A broker asking an owner for permission to represent a property. Not a purchase, not an inquiry.                     |
| **Broker property lead** | An owner-facing mirror of a broker's CRM contact record. Denormalized on purpose.                                    |
| **Portal**               | The owner-side vs broker-side split of the app. A user sees one portal, never both.                                  |
| **Pipeline**             | The broker's CRM stages a contact moves through toward a closed deal.                                                |

Broker UI terminology: use **Client** / **Clients** for the broker’s CRM records everywhere (navigation, counts, actions, forms, and messages). Buyer, Tenant, and Investor describe client types. Reserve **Customer** for billing language about the broker as the platform’s customer. API fields, internal identifiers, and routes may retain their existing names.

Note on user-facing language: internal terms are not always the right words to
show users. "Request to represent" reads better to an owner as something like
"a broker wants to sell your property." Plain language wins in the UI.

---

## Market context

- The launch targets a **global audience** — not one country or city.
- Users are onboarded **by hand** at first, from personal contacts — not
  through marketing or paid acquisition.
- Users are **not technical**, and will mostly be on **inexpensive Android
  phones** over mobile data, often outdoors — not laptops.
- Money uses the listing's or account's currency through `lib/format/`.
  **INR** prices use lakh and crore (`₹85 L`, `₹1.25 Cr`); other currencies use
  their own short form.
- Dates, phones, and time zones must not assume one country in new code. Some
  existing code still assumes India; see "Known gaps" in `docs/PHASES.md`.

---

## Repo boundary

This repository is the **frontend only** (Next.js App Router, React, Tailwind
v4, shadcn/ui).

The backend is a **completely separate repository** (`broker-backend`,
NestJS + Prisma + PostgreSQL). It is **not** a monorepo.

Never assume backend files, schema files, migrations, or server code exist in
this repo. Data comes from the API over HTTP.

Commands: `npm run dev`, `npm run check` (lint + format + typecheck),
`npm run test`, `npm run build`.

---

## Scope — deferred, no phase assigned

These are **not** in Phase 1 or Phase 2. Do not build, scaffold, or design for
them:

- WhatsApp Business API automation
- In-app payments and billing (checkout, invoices, plan enforcement). The plans
  themselves are decided; see "Plans and pricing" below
- In-app chat or messaging between users
- Ratings, reviews, and public reputation scores
- Team management UI (the data model supports it; the screens are later)
- Any AI features (listing writer, matching, lead scoring, price suggestion)
- Buyer-facing accounts or buyer login

If a request seems to need one of these, flag it rather than building it.

---

## Plans and pricing (decided December 2026, revised 28 December 2026)

One paid plan, **Broker**, with everything included and no limits.

| Billed in | Founding price (first 50 brokers) | Standard price |
| --------- | --------------------------------- | -------------- |
| India (INR) | ₹499 a month | ₹799 a month |
| Everywhere else (USD) | US$9 a month | US$19 a month |

- **60 days free** for every new account. No card is needed. When the trial ends
  the account becomes read-only until the broker subscribes; nothing they added
  is lost.
- **Founding 50**: one worldwide pool. A founding broker keeps the founding price
  for as long as the subscription stays active. The "places left" counter reads
  `FOUNDING_CLAIMED` in `config/pricing.ts`: `null` hides it. Set it only from
  real paid subscriptions (by hand until the backend sends a live count); never
  show a made-up count.
- **Yearly** billing charges 10 months for 12 (2 months free).
- The currency comes from the visitor's location (IP first): INR in India, USD
  for everyone else. No exchange-rate conversion.
- Payments will go through **Razorpay** (UPI, cards, netbanking, wallets in
  India; cards and PayPal elsewhere). Payment logos live in `public/payments/`.
- One source: `config/pricing.ts`. The landing pricing section, FAQ, structured
  data and Terms all read from it. Never type a price anywhere else.
- Billing and read-only enforcement are **not built**. Until they are, these
  values only drive what public pages say.

---

## Open questions

These are genuinely undecided. Do not invent an answer — ask.

- Official production domain
- Exact pipeline stage names and count
- When Phase 2 starts

---

## Hard constraints (every task)

Expensive to get wrong even while planning. Detail is in the linked docs.

1. **Phase gate.** Owner, marketplace, and representation features stay behind
   `FEATURE_PLATFORM_OWNER`. New broker work must work with it off.
2. **Two roles only.** Owner and Broker. No admin, agency, or team-member role.
3. **Frontend only.** No backend code, schema, or migrations here.
4. **Phone first.** Design at 360px on a cheap Android phone; desktop is the
   enhancement. No page-level horizontal scroll. Touch targets 44px or more.
5. **Portals never mix.** `app/(role)/owner/` and `app/(role)/broker/` never
   import from each other. Shared code goes in `features/` or
   `components/shared/`. A user sees one portal, never both.
6. **Dependencies flow one way:** `app/ → features/ → components/ → lib/`.
   `app/` is routing only. Detail: `docs/STRUCTURE.md`.
7. **Never edit `components/ui/`** (vendored shadcn). Wrap it in
   `components/shared/`. `lib/utils.ts` holds `cn()` only.
8. **Default `noindex`** for auth and portal routes; metadata is
   server-rendered. Detail: `docs/SEO.md`.
9. **Never a bare `brokerId` / `ownerId`.** Use `brokerUserId` /
   `brokerProfileId` (and owner equivalents) — the wrong id shows the wrong
   person's data. Detail: `docs/NAMING.md`.
10. **Format through `lib/format/`.** No inline price, phone, or date
    formatting. `snake_case` only inside `lib/api/`.
11. **Design tokens, not raw values.** Warm cream canvas, one green hue family.
    `urgent` means a deadline, `danger` means destructive — never decoration.
    Detail: `docs/DESIGN.md`.
12. **No fabricated claims.** No invented testimonials, user counts, pricing,
    or features the app does not have.
13. **Build with the Ogently design system** (`features/design-system/`,
    shown at `/design-system`). Every new screen, page, or design (code or
    Figma, including the landing page) uses it. No new colours, fonts, shadows, or one-off components without asking.

---

## Design system — build everything from it

When asked to build or design anything, use the **Ogently design system**.
The main reference is **`features/design-system/`**, rendered at the
**`/design-system`** route (`npm run dev`, then open it). Look there first:
every component, variant, size, state, colour, type step, and shadow the app
uses is shown with its usage note.

| Layer               | Where                                                                                                   | Role                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| **Reference**       | `features/design-system/` (`theme/*-tokens.ts`, `theme/*-theme-page.tsx`) → `/design-system`           | **Main design system.** Start here.        |
| **Implementation**  | `app/globals.css` (tokens), `app/common.scss` (type steps), `components/ui/*`, `components/shared/*`    | What the reference renders; keep in sync   |
| **Figma**           | File "Ogently Landing Page" (key `o15eTNZWzwAmu232Mhzrcs`), page **Design system**                     | Mirror for design work                     |

All three must agree. If a value differs between them, stop and flag it.
Do not quietly pick one.

The Figma mirror holds:

- **Variables:** `Color` (neutral, ink, brand, highlight, signal, whatsapp,
  stage, ui), `Radius` (card 20, inner 12, control 12, full), `Size`
  (control xs–xl, touch-min 44), `Spacing` (4px steps), `Badge palette`.
  Each carries its CSS variable as code syntax.
- **Text styles:** `Desktop/*` and `Mobile/*` for every step in
  `features/design-system/theme/type-scale.ts`, plus `UI/Control`, `UI/Label`,
  `UI/Badge`.
- **Effect styles:** `Shadow/xs` – `Shadow/xl`, `float`, `brand-glow`,
  `brand-glow-soft`, `danger-glow-soft`.
- **Components:** `Button` (variant × size), `Badge` (colour × dot),
  `Input` (rest, focus, error, success, disabled), `Card` (surface, dark ×
  default, sm).

Rules:

1. In Figma, bind fills, radii, and sizes to the variables and use the text
   and effect styles. No raw hex, no detached text.
2. In code, use tokens and the `components/ui` / `components/shared`
   components. No raw hex or arbitrary values.
3. Changing a token? Follow `docs/DESIGN-SYSTEM-SYNC.md`: `globals.css`,
   `features/design-system/theme/*.ts`, and `docs/DESIGN.md` together, then
   update the Figma variables to match.
4. Something the system lacks (new colour, new component)? Ask before adding.

---

## UI conventions (icons)

**All app icons come from Tabler** via one registry:

`components/shared/icons.tsx`

```tsx
import { WhatsAppIcon, CallIcon, Search, MapPin } from "@/components/shared/icons";
```

Rules:

1. **Never import from `lucide-react`.** The app uses Tabler only. If
   `npx shadcn add` reintroduces Lucide in `components/ui/`, remap those
   imports to `@/components/shared/icons` immediately.
2. **Never import `@tabler/icons-react` directly** in feature / UI code. Add
   the icon to `icons.tsx` first, then import from there — so the glyph stays
   the same everywhere.
3. **Product actions use semantic names** so Call / WhatsApp never drift:
    - `WhatsAppIcon` — every WhatsApp CTA
    - `CallIcon` — every dial / `tel:` CTA
    - `MailIcon` — email channel actions
4. Prefer short aliases already in the registry (`Search`, `MapPin`, `Check`)
   for general UI. Type for icon props: `AppIcon` (not `LucideIcon`).
5. To add an icon: update `scripts/generate-icons-module.mjs` (or add a
   semantic export in `icons.tsx`) and re-run the generator if needed.

---

## UI conventions (price)

**Listing ask prices** (sale price, monthly rent on a property) always render
through `<PriceWithCommission>` from `components/shared/price-with-commission.tsx`.

Do **not** use bare `<Price>`, `formatPriceInr` / `formatRentInr` in JSX, or a
hand-rolled hover tip for those amounts.

| Role   | When commission is set      | When commission is unset          |
| ------ | --------------------------- | --------------------------------- |
| Broker | "You get ₹…" (+ detail)     | "Owner hasn't added a commission" |
| Owner  | "Broker gets ₹…" (+ detail) | "You haven't added a commission"  |

Pass `audience="broker"` or `audience="owner"` to match the portal. Pass
`commissionPercent` (sale) and/or `commissionAmountInr` (rent). Prefer `size`
(`xs`–`2xl`) over one-off type classes. Empty tip is on by default
(`showEmptyTip`). The price is underlined only when a commission is set; with
no commission it still shows the hover tip, without an underline.

**Exceptions — keep `<Price>` or `lib/format/price`:** buyer offers, budgets,
totals ("₹X in play"), per-sqft helpers, form live previews, and any amount that
is not a listing ask. Formatting still goes through `lib/format/` — never inline.

Full reuse table: `docs/REUSE.md`.

---

## UI conventions (list filter chrome)

**Same filter language, different chrome.** Do not copy the Owner listings
marketplace top bar onto every property-related page.

| Screen kind            | Chrome                                                                                                                                                                                                                                                             | Examples                                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| **Marketplace browse** | Multi-segment **top search band** (Where, Looking for, Budget, Area, Category, Property type) + Advanced **Filters** sheet for type-specific + extras (BHK, furnishing, ready-to-move when visible; listed age, commission) + optional quick chips / search / sort | Broker **Owner listings** (`/broker/owner-listings`)                                               |
| **Normal list / CRM**  | **Filters** button (opens a sheet) with only the dims that page needs — plus page-specific tabs, chips, search, sort. No marketplace band                                                                                                                          | My Deals, Your listings, Pipeline, Visits (and owner mirrors: requests, properties, leads, visits) |

Rules:

1. The band is for **discovering an unknown pool**. CRM and inventory screens
   are smaller, job-specific lists — status, stage, date, and person filters
   usually matter more than the full discovery set.
2. Reuse option labels and meaning (sale/rent, BHK, etc.) across pages; do
   **not** force the same six band controls onto every list.
3. On phone, a six-segment band burns the first viewport — reserve it for
   marketplace only.
4. Layout detail and anti-patterns: `docs/DESIGN.md` §5.6.

---

## UI conventions (conditional property filters)

**Filters are condition-based — same idea as the Add Property form.** A control
that cannot apply to the current selection must be **hidden**, not shown empty
or disabled-with-noise. When it hides, **clear its value** so a stale BHK /
furnishing / etc. does not keep filtering the list.

Authority for “when does this field exist on a listing?”:

- `lib/visibility/derive.ts` — flags (`isPlot`, `isResidential`, `isInBuilding`, …)
- `lib/visibility/rules.ts` — `FIELD_RULES` visibility per form path

Browse / list filters must follow those rules (or a thin shared helper derived
from them). Do **not** invent a second visibility matrix in the filter UI.

Examples (non-exhaustive — read `FIELD_RULES` for the full set):

| Selection                                      | Hide / clear these filters                                                               |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Category or type is **plot / land** (`isPlot`) | BHK, bathrooms, balconies, furnishing, parking, floor, property condition, ready-to-move |
| Category is **not residential**                | BHK (and other residential-only dims)                                                    |
| Looking for **sale only**                      | Rent commission amount range (show sale % if commission filters exist)                   |
| Looking for **rent only**                      | Sale commission % range                                                                  |
| Category is **agricultural**                   | Nearby-place style filters (form hides nearby places here)                               |

Also:

1. **Property type options** shrink to the selected **category** (same lists as
   `PROPERTY_TYPES` in `constants/property.ts`).
2. **Budget presets** switch sale vs rent with Looking for (already on Owner
   listings).
3. When the user changes category / type / Looking for, clear every filter that
   just became hidden — same as the form’s `stripHidden` spirit.
4. Never show a filter for an attribute the Add Property form does not collect
   for that selection.
