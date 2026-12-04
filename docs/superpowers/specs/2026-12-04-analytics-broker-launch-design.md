# Property analytics for the broker-only launch

## Why

The first phase ships the broker portal only. Brokers create their own
listings and may attach an exclusive (offline) owner contact, but owners do
not have accounts. Property analytics must show only what a broker's own
records can support, so the module can be productionised against the API.

## Classification

| Part of the Analytics tab                                | Depends on         | Phase 1 |
| -------------------------------------------------------- | ------------------ | ------- |
| Stat strip: Clients, Site visits, Sold for / Best offer  | Broker records     | Keep    |
| Needs your attention (tasks, visit outcomes, follow-ups) | Broker records     | Keep    |
| Client journey funnel + stage bar                        | Broker pipeline    | Keep    |
| Site visits card                                         | Broker visits      | Keep    |
| Clients on this property                                 | Broker pipeline    | Keep    |
| Deal commission                                          | Listing commission | Keep    |
| Offer status (waiting / accepted / declined) everywhere  | **Platform owner** | Hide    |

No part reads the exclusive owner. The backend already skips owner
confirmation for broker and exclusive-owner listings (`offerNeedsOwner`),
so live offers arrive with `offerStatus: null`.

## Approaches

1. **Normalise in the report builder (chosen).** `buildPropertyReport` takes
   `{ ownerDecisions }`; when false it drops offer status. Every card already
   hides status UI when status is null, so one switch covers live and sample
   data.
2. Gate each component with `FEATURE_PLATFORM_OWNER`. More call sites, easy to
   miss one, and the sample data would still drive "waiting" attention.
3. Strip status in the API client. Hides it from analytics math tests and
   couples the network layer to UI policy.

## Changes

- `buildPropertyReport(data, now, { ownerDecisions = true })`; the content
  page passes `FEATURE_PLATFORM_OWNER`.
- Offers card: hide the Waiting / Accepted / Declined row when owner
  decisions are off; "Best standing offer" reads "Highest offer".
- Offers stat: when there are no decision counts, show the highest offer
  instead of falling back to "No offers yet" (bug with live phase-1 data).
- Delete unused files: `broker-property-analytics.tsx`,
  `broker-analytics-charts.tsx`, `broker-analytics-demo.ts`,
  `analytics-attention.tsx`.

## Non-goals

No backend change in this step. Backend support for production analytics is
the next piece of work.

## Production pass (backend + integration)

`GET /properties/:id/analytics` already served the full contract. Changes:

- Backend: per-listing and portfolio analytics drop stored offer decisions
  while `FEATURE_PLATFORM_OWNER` is off (`property-analytics.spec.ts`).
- "Needs your attention" asks `/clients/leads?propertyId=…` instead of paging
  through the whole pipeline every minute.
- No bare `0`: the attention badge hides when empty; Site visits and Offers
  show "—" with the detail line explaining why.
