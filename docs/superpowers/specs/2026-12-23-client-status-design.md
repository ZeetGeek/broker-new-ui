# Client status chip and simpler Clients page

Status: approved 2026-12-23.

## Why

The Clients page repeats closed deals that Pipeline already shows, and its chip
never changes when a deal closes. The broker should see at a glance who is still
looking and who is done, and be able to put a client back to work.

## Behaviour

- Chip: Buying / Renting / Buying or renting while looking; Bought / Rented when
  the client's latest won deal is newer than anything that says they are looking
  again.
- "Looking again" is: the broker picking Looking to buy / rent / Either on the
  chip, or an open deal attached or moved to another stage after the win. An older deal still open and untouched since the
  time of the win does not count.
- Reopening the won deal reverts the chip. Bought / Rented can't be set by hand.
- Page: Clients and Owners tabs stay. The View filter and closed deals list go.
  Deleted moves to the toolbar's "⋯" menu, with a clear way back.
- Bought and Rented clients stay in the list.

## Approaches

1. **Derive in the backend, store only `clients.looking_since` (chosen).**
   Follows reopen and re-close with no sync code.
2. Store the status. Simpler reads; drifts when a deal is reopened.
3. Derive in the frontend. No migration; other screens would disagree.

## Constraints

- One nullable column. The migration is written, not applied to the shared DB
  without the user's OK.
- Release the backend first. The frontend falls back to the client type when
  the API sends no status.
- Nothing is committed.
