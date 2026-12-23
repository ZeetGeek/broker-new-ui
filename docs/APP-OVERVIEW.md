# App overview

> Product name: **Ogently**.
> This document explains **what the product is**, who it is for, and what this
> frontend repo contains. For engineering rules, see `AGENTS.md` and the other
> files under `docs/`.
>
> **Current phase: Phase 1 — broker CRM only.** Owners are not users yet; the
> owner/marketplace parts described below are Phase 2 and are switched off.
> See `docs/PHASES.md`.

---

## One-line summary

A **real estate CRM and marketplace for a global audience** that connects
**property owners** and **brokers**. A listing is entered once and flows into
the broker’s deal pipeline after consent.

---

## The problem it solves

Today the market is split:

| Typical product | What it does well       | What it forces people to do                    |
| --------------- | ----------------------- | ---------------------------------------------- |
| Listing portals | Owners publish supply   | Brokers still copy listings by hand into a CRM |
| Broker CRMs     | Pipeline and follow-ups | Brokers type every property themselves         |

This app connects both sides in one system so the **same property record** moves
from owner listing → broker representation → CRM pipeline after approval.

---

## Who uses it

There are only **two roles**:

| Role       | Who they are                 | Main job in the product                                                        |
| ---------- | ---------------------------- | ------------------------------------------------------------------------------ |
| **Owner**  | Property owners and builders | List property, approve who may represent it, track visits and leads            |
| **Broker** | Agents and agencies          | Browse supply, request representation, manage clients, pipeline, visits, tasks |

There is **no** separate admin, agency, or team-member role in the product model.
Accounts can be `individual` or `organization` (builder company / broker agency);
organization accounts can manage a team later, but team members are still Owner or
Broker — not a third role.

A signed-in user sees **one portal only** (owner **or** broker), never both.

---

## The core loop (the whole product)

```
Owner lists a property
  → Broker browses the live owner property pool (marketplace)
  → Broker sends a "request to represent"
  → Owner approves or rejects
  → On approval, the property lands in the broker’s CRM pipeline automatically
  → Broker works the deal to close (clients, visits, tasks, stages)
```

Rules that define the product:

1. **Consent-gated representation** — a broker does not “take” a listing; the
   owner must approve (owners can also invite a broker).
2. **No manual re-entry** — property data is entered once by the owner (or by a
   broker adding their own inventory) and must flow forward without retyping.
3. **Bidirectional consent** — broker requests _or_ owner invites.

Plain UI language matters: “request to represent” may show to an owner as
something like “a broker wants to sell your property.”

---

## What each portal includes

### Broker portal (primary launch focus)

Typical navigation and surfaces:

| Area                                                     | Purpose                                                     |
| -------------------------------------------------------- | ----------------------------------------------------------- |
| **Dashboard**                                            | Day-to-day overview / home                                  |
| **Clients**                                              | CRM people (buyers, tenants, investors — UI says “Clients”) |
| **My listings**                                          | Broker’s own inventory                                      |
| **Pipeline**                                             | Deals moving through stages toward close                    |
| **Visits**                                               | Site visits / scheduling                                    |
| **Marketplace** _(when owner platform is on)_            | Browse owner listings; request to represent                 |
| **Requests & invitations** _(when owner platform is on)_ | Outgoing requests and owner invites                         |
| **Tasks**                                                | Follow-ups and to-dos                                       |
| **Earnings**                                             | Commission / earnings views                                 |
| **Profile / notifications / referrals**                  | Account, alerts, invite-style growth                        |

Brokers also have property create/edit flows, deal detail, saved properties
(feature-flagged), and public share pages for listings.

### Owner portal (built; may be gated for launch)

| Area               | Purpose                                   |
| ------------------ | ----------------------------------------- |
| **Overview**       | Home                                      |
| **My properties**  | Create, edit, manage listings             |
| **Browse brokers** | Find brokers to invite                    |
| **Requests**       | Approve / reject representation requests  |
| **Visits**         | Visits on their properties                |
| **Leads**          | Offers / lead mirror from broker activity |

### Public / auth

- Marketing / landing home
- Login, register, forgot / reset password, email verify
- Public property share page (`/property/[id]`)
- Design-system lab routes for UI development

---

## Market and UX assumptions

- **Global launch audience.** Use the listing or account's market currency.
  INR values use lakh and crore formatting (`₹85 L`, `₹1.25 Cr`).
- Users are mostly **non-technical**, often on **inexpensive Android phones**
- Design is **360px phone-first**; desktop is enhancement
- Early users are onboarded by hand (personal contacts), not paid acquisition

---

## What this repository is

| This repo (`broker-new-ui`) | Separate repo (`broker-backend`) |
| --------------------------- | -------------------------------- |
| Next.js **frontend only**   | NestJS + Prisma + PostgreSQL API |
| Talks to the API over HTTP  | Owns data, auth policy, schema   |

Frontend stack (high level): Next.js App Router, React, Tailwind, TanStack Query,
Redux Toolkit where used, shadcn-based UI primitives (vendored under
`components/ui/`).

Code layout (short form):

- `app/` — routes only
- `features/` — domain UI and logic
- `components/` — layout + shared UI (do not edit vendored `components/ui/`)
- `lib/` — API client, formatters, validation, helpers

---

## Launch / feature flags (important)

Phase 1 ships in **broker-only** mode (full detail: `docs/PHASES.md`):

- `NEXT_PUBLIC_FEATURE_PLATFORM_OWNER=true` turns on owner accounts and
  marketplace / representation flows.
- When that flag is off, owner routes are unavailable and marketplace / my-deals
  style surfaces are redirected or hidden.

Other temporary flags exist (e.g. RERA verification UI, public profile URL,
saved-property UI). See `config/index.ts` and `docs/BROKER_ONLY_DEPLOYMENT.md`.

Mock / fixture UI mode: `NEXT_PUBLIC_USE_MOCK_DATA=true` for design without a
live API.

---

## Deferred (no phase assigned)

Not in Phase 1 or Phase 2. Do not build or scaffold these:

- WhatsApp Business API automation
- Payments / subscriptions / pricing tiers
- In-app chat between users
- Ratings / public reputation
- Team management UI (model later; screens later)
- AI features (listing writer, matching, scoring, price suggestion)
- Buyer-facing accounts or buyer login

---

## Domain vocabulary (use these meanings)

| Term                     | Meaning                                          |
| ------------------------ | ------------------------------------------------ |
| **Representation**       | Consent-gated owner↔broker link for one property |
| **Request to represent** | Broker asking permission to represent a listing  |
| **Broker property lead** | Owner-facing mirror of a broker CRM contact      |
| **Portal**               | Owner-side vs broker-side app split              |
| **Pipeline**             | Broker CRM stages for a deal                     |

---

## Open product questions

Still undecided — do not invent answers in the product:

- Official production domain
- When Phase 2 starts
- What “free” means and for how long
- Exact pipeline stage names and count

---

## Related docs

| Doc                                                   | Use it for                                  |
| ----------------------------------------------------- | ------------------------------------------- |
| `AGENTS.md`                                           | Product rules agents and humans must follow |
| `docs/STRUCTURE.md`                                   | Where files and folders belong              |
| `docs/DESIGN.md`                                      | Visual system, filters, layout              |
| `docs/NAMING.md`                                      | Naming conventions                          |
| `docs/PHASES.md`                                      | Phase 1 vs Phase 2, scope, known gaps       |
| `docs/BROKER_ONLY_DEPLOYMENT.md`                      | Broker-only launch gates                    |
| `docs/SEO.md`                                         | Metadata, indexing, launch checklist        |
| `docs/MESSAGES.md` / `EMPTY_STATES.md` / `LOADING.md` | Copy and state patterns                     |

---

## Bottom line

**Ogently** is a real estate platform for a global audience where
owners list supply, brokers discover and request representation, and approved
listings become CRM pipeline work automatically — so brokers stop retyping
property data and owners keep control of who represents their assets.
