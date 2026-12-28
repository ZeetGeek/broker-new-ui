# Phases

This file is the authority on **what is being built now and what comes later**.
If a task, design, or piece of copy does not fit the current phase, stop and flag it.

| Phase       | Name                         | Status        | Who can sign up    |
| ----------- | ---------------------------- | ------------- | ------------------ |
| **Phase 1** | Broker CRM                   | **Current**   | Brokers only       |
| **Phase 2** | Owner + broker collaboration | Not started   | Owners and brokers |
| Later       | Deferred features            | Not scheduled | —                  |

The Phase 2 start date is **not decided**. Do not assume one.

---

## Phase 1 — Broker CRM (current)

A standalone CRM for real estate brokers. A broker manages their own listings,
clients, site visits, and deals in one place, mostly from a phone.

**Audience:** brokers worldwide (individual brokers and broker agencies).
Owners are **not** users in Phase 1. They exist only as contacts that a broker
adds to their own CRM.

### In scope

| Area           | What the broker can do                                                                      |
| -------------- | ------------------------------------------------------------------------------------------- |
| Dashboard      | See today's work: visits, tasks, deal activity                                              |
| My listings    | Add and manage their own property inventory (one form, quick add, drafts)                   |
| Share listing  | Send a public property link (`/property/[id]`) that hides address, lowest price, commission |
| Clients        | Keep buyers, tenants, and investors with budget, areas, and what they want                  |
| Owner contacts | Keep owner contact details the broker adds themselves (contacts, not accounts)              |
| Visits         | Schedule site visits with length and reminders                                              |
| Pipeline       | Move each client toward a closed deal                                                       |
| Tasks          | Follow-ups, typed in plain language ("Call Rahul tomorrow 5pm")                             |
| Earnings       | Estimated commission by month and by area                                                   |
| Contact        | Call or WhatsApp from any record (device dialer / the broker's own WhatsApp — no API)       |

### Out of scope in Phase 1

- Owner signup, owner login, and the whole owner portal (`/owner/*`)
- The marketplace (brokers browsing an owner-supplied property pool)
- Request to represent, owner approval, owner invitations
- "My deals" / "Requests & invitations", owner profile pages, referrals
- Owner visit slots and the owner-facing broker property lead mirror

### How Phase 1 is enforced in code

One flag controls it: `FEATURE_PLATFORM_OWNER` in `config/index.ts`, read from
`NEXT_PUBLIC_FEATURE_PLATFORM_OWNER`.

- Only the exact string `true` turns owner features on. Unset, empty, or any
  other value means **Phase 1**.
- It is compiled into the client bundle. Changing it needs a fresh build.
- Release checks for broker-only mode: `docs/BROKER_ONLY_DEPLOYMENT.md`.

Smaller temporary flags in the same file (`FEATURE_RERA_VERIFICATION`,
`FEATURE_PUBLIC_PROFILE_URL`, `FEATURE_SAVED_PROPERTIES`, `FEATURE_REFERRALS`)
hide finished-but-paused UI. Keep that code; do not delete it.

### Rules for working in Phase 1

1. **Owner and marketplace code stays, gated.** Phase 2 code already exists in
   this repo. Do not delete it, and do not break it when you change shared code.
   Keep it behind `FEATURE_PLATFORM_OWNER`.
2. **New Phase 1 work must not depend on owner accounts.** Anything a broker
   needs must work when the flag is off.
3. **Public copy speaks to brokers only.** The landing page, metadata, emails,
   and empty states must not mention owner signup, the marketplace, or
   representation requests, and must never promise a feature that is off.
4. **Data model stays Phase-2-ready.** Do not rename or drop API fields that
   Phase 2 needs (representation, owner ids, broker property lead) just because
   Phase 1 does not show them.

---

## Phase 2 — Owner + broker collaboration

Phase 2 turns on the full product described in `AGENTS.md`: owners and brokers
work together on the same property, with no retyping.

```
Owner lists a property
  → Broker browses the live property pool (marketplace)
  → Broker sends a request to represent  (or the owner invites a broker)
  → Owner approves or rejects
  → On approval, the property lands in the broker's pipeline automatically
  → Broker works the deal to close
```

What Phase 2 adds:

- Owner and builder accounts (individual and organization)
- Owner portal: My properties, Browse brokers, Requests, Visits, Leads
- Broker marketplace and Requests & invitations
- Bidirectional, consent-gated representation
- Owner visit slots that brokers book for their clients
- Owner-facing view of broker activity on their property (broker property leads)

Turning it on: set `NEXT_PUBLIC_FEATURE_PLATFORM_OWNER=true`, rebuild, and
re-check owner and broker routes. Backend policy lives in the separate API repo.

---

## Later — deferred (no phase assigned)

Do not build, scaffold, or design for these. Flag the request instead.

- WhatsApp Business API automation
- In-app payments and billing (checkout, invoices, plan enforcement). The Broker
  plan and its prices are decided; see "Plans and pricing" in `AGENTS.md`
- In-app chat or messaging between users
- Ratings, reviews, and public reputation scores
- Team management UI (the data model supports teams; the screens wait)
- AI features (listing writer, matching, lead scoring, price suggestion)
- Buyer-facing accounts or buyer login

---

## Known gaps for a global launch

The product targets a global audience, but parts of the code still assume
India. These are **real gaps in the current code**, not the target behaviour.
Do not copy these patterns into new work; fix them when you touch them.

| Gap                                                       | Where                                                                         |
| --------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Timezone fixed to `Asia/Kolkata` (IST)                    | Tasks, visits and dashboard date logic (`docs/TASKS.md`, `lib/`, `features/`) |
| Phone display / WhatsApp links assume `+91` and 10 digits | `lib/format/phone.ts`, mobile validation in `docs/MESSAGES.md`                |
| India-specific fields                                     | RERA number, carpet vs built-up area, `BHK` labels                            |
| INR as the fallback currency                              | `DEFAULT_CURRENCY` in `lib/format/currency.ts`                                |

What is already global: money goes through the listing or account currency
(`lib/format/currency.ts`, `money.ts`, `price.ts`). INR uses lakh and crore;
other currencies use their own short form.
