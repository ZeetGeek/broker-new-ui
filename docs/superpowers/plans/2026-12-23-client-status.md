# Client status chip Implementation Plan

> Executed inline in one session. No commits: the user commits manually.

**Goal:** Clients show Buying / Renting / Bought / Rented correctly, brokers can
put a client back to looking, and the Clients page loses its View filter.

**Architecture:** The backend derives `dealStatus` (`bought | rented | null`)
from a client's leads and `clients.looking_since`. Null means still looking, and
`clientType` says for what. The frontend maps both to one badge.

**Spec:** `docs/superpowers/specs/2026-12-23-client-status-design.md`

## Global constraints

- Never apply the migration to the shared DB without the user's OK.
- Bought / Rented are never settable by hand.
- Older API responses without `dealStatus` read as still looking.

## Review focus

- Reopening the won deal returns the client to looking.
- An open deal untouched since before the win does not hide Bought.
- A won deal with no `resolved_at` (old data) still counts.
- A one-tap switch from buying to renting must not erase the buy budget.
- Leaving Pipeline right after a sale must not show a stale chip on Clients.

## Tasks

- [x] 1. Backend: `src/client/client-status.ts` with
      `clientDealStatus(client): 'bought' | 'rented' | null` and
      `CLIENT_STATUS_SELECT`; spec beside it.
- [x] 2. Backend: `looking_since` column and migration; `lookingAgain` on
      `PATCH /clients/:id`; `dealStatus` on contacts, listing people options and
      task link options.
- [x] 3. Frontend data: `ClientItem.dealStatus`, `clientsApi.setLookingFor`,
      sample data, shared badge used by cards and pickers; tests.
- [x] 4. Frontend UI: `ClientStatusChip` on card and details panel; View filter
      and `sold-contacts-list.tsx` removed; Deleted in the "⋯" menu with a way back.
- [x] 5. Refresh Clients data after a deal or visit is saved.
- [x] 6. Verify: unit tests, types, lint, API run on a throwaway DB, browser.
