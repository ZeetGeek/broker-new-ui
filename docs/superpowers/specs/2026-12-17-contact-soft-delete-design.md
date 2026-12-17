# Deleting clients and owner contacts without breaking reports

Date: 2026-12-17 · Size: project (backend and frontend) · Status: approved 2026-12-17, updated after the module check

## Intent

A broker can delete a client or an owner contact today, and the row is
destroyed. A client's lost deals go with it, so past Earnings change: lost
counts and reasons drop, and the win rate rises. Deleting an owner contact
removes any record of who owned a sold property.

After this change, deleting a contact removes it from daily work, and
**deleting, restoring or erasing a contact never changes a closed-deal number**.

## Goals

- Won and lost deals keep counting after the contact is deleted or erased.
- Dashboard, Pipeline and Earnings count deals by one shared rule.
- A deleted contact can be restored.
- A broker can permanently erase a person's details without changing reports.

## Non-goals

- Closing or deleting **broker and platform-owner accounts**. Separate design.
- Recovering contacts that were already deleted. Their data is gone.
- Automatic cleanup of old deleted contacts.
- Agency-specific screens. Existing agency scoping must still hold.

## Approaches

- **Hide and keep the record (chosen).** Mark the contact deleted and keep
  its row and links. Reports stay right, restore is possible, and listings
  already work this way. Cost: every list and picker must skip deleted contacts.
- **Delete, and copy the details onto each deal.** No undo. Earnings and
  Pipeline find deals through the client, so unlinked deals would vanish
  unless those queries were rebuilt.
- **Block deletion when there is any history.** Simple, but brokers could
  never clean up their lists.

## Decided with the user

1. Adding a deleted contact's phone number offers **Restore** or **This is a
   different person**.
2. Deleted contacts are kept until the broker erases them.
3. Erasing personal details is in the first version.

## The counting rule

| Deal                 | Counts when                                                   |
| -------------------- | ------------------------------------------------------------- |
| Closed (won or lost) | Always                                                        |
| Open                 | Its client is not deleted **and** its property is not deleted |

A deal with no client link is treated as having an active client. A missing
stage counts as open.

This lives in **one backend helper**, used by every deal list and count. It
extends the rule in `liveLeadsWhere` (`src/earnings/earnings.service.ts`).

**Trap:** `ClientAccess.listWhere` scopes both client lists and deal queries,
including Earnings. Adding "not deleted" to it would hide closed deals and
recreate the bug. Leave `listWhere` as the permission scope and add a separate
`activeListWhere` for screens and pickers that show only current clients.

## Behaviour

### Delete a client

In one transaction:

1. Mark the client deleted, with who and when.
2. Cancel visits that haven't started, with the existing
   `cancelNotStartedVisits`. Send the usual cancellation notices after commit.

3. If that leaves a Site visit deal with no active visit, move it back a stage
   with `restoreDealAfterVisitCancel`, as a normal cancellation does.

This runs under the broker's existing visit lock (`withBrokerVisitLock`), and
booking re-checks the client inside that lock. A visit can't be booked for a
client who is being deleted.

Closed deals, past visits, notes and tasks are not touched. Won deals no longer
block the delete. The activity feed logs "Moved Ramesh to Deleted".

### Deals of a deleted client

- Open deals leave Pipeline, live totals and "attached clients" on listings.
- Closed deals stay in Pipeline and Earnings with a **Deleted** label.
- Deal changes are refused with 409: stage, offer, owner's answer to an offer,
  call log, removing the property, visit booking, rescheduling, reopening and
  undoing a sale. Message: "Restore this client to change the deal."
- A visit that already started can still be marked completed or not attended,
  or be cancelled. Otherwise it would wait for an update forever.
- Selling the property, or ending its representation, normally closes open
  deals as lost. Both must **skip deals of deleted clients**, so the lost
  count doesn't move.

### Restore a client

- The client, notes, task links and open deals come back. Cancelled visits
  stay cancelled.
- An open deal whose property has since been sold, or that the broker no
  longer represents, closes as lost on the restore date. A sold property uses
  the existing `bought_elsewhere` reason.
- An open deal on a deleted listing stays hidden by the counting rule.

### Delete and restore an owner contact

- The owner is marked deleted. `Property.exclusiveOwnerId` is **kept**, so
  restore reconnects everything.
- **Unsold listings** show "Deleted owner". The API returns `exclusiveOwnerId`,
  `exclusiveOwner` and `ownerName` as null, plus `ownerDeleted: true`. The app
  then treats the listing as having no owner, as it does today: it offers
  "Attach or create owner", and the edit form saves without touching the link.
- **Adding clients to an unsold listing** needs an active owner. That check
  must test for a non-deleted owner, not just a filled link. Existing deals on
  the listing carry on.
- **Editing a sold listing** resends its owner. An unchanged owner is accepted
  even when deleted; only a newly chosen owner must be active.
- **Search and filters** on listings, Pipeline and Visits don't match a deleted
  owner's name or phone, except on sold listings.
- The broker can attach another owner. Restoring the old one doesn't undo that.
- **Sold listings** keep the owner's name, with a Deleted label.
- Deals and visits are unaffected, but show the owner by the same rule.

### Adding a phone number that belongs to a deleted contact

Create and edit return 409 with a code the frontend can act on:

```json
{ "code": "contact_deleted", "contact": { "id": "…", "name": "Ramesh" } }
```

`contact` is included only if the caller may see that contact.

- **Restore Ramesh** restores the old contact and discards the new form.
- **This is a different person** resends the request with
  `releaseDeletedPhone: true`. The old contact gives up its claim on the
  number and keeps its history.

Restoring a contact whose number is now used by someone else returns 409
(`phone_in_use`). The broker enters another number to finish the restore.

### Erase personal details

Available only from the Deleted list, like "Delete permanently" on listings.
It can't be undone, and an erased contact leaves the Deleted list.

| Record                | Wiped                                                                                                                                                                      | Kept                                            |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Client                | Name (becomes "Deleted client"), phone, email, photo, notes, location, budgets, requirements                                                                               | Id, broker, assignment, dates                   |
| Owner contact         | Name (becomes "Deleted owner"), phone, email, photo, address, RERA number, notes                                                                                           | Id, broker, owner type, dates                   |
| Deals                 | Buyer name and phone, notes, free text in activity and stage history                                                                                                       | Stages, dates, amounts, commission, lost reason |
| Visits                | Notes                                                                                                                                                                      | Date, status                                    |
| Client activity notes | Deleted                                                                                                                                                                    |                                                 |
| Activity feed         | Name, phone and note text in entries about the contact, its deals or visits. Match `metadata.clientId` too, because entries for removed deals have no deal left to look up | Action and date                                 |
| Notifications         | Deleted when linked to the contact, its deals or visits                                                                                                                    |                                                 |
| Tasks                 | Contact link                                                                                                                                                               | Task text                                       |

Task text is the broker's own writing, so it is not scanned. The confirmation
says so.

## Data changes (backend)

On both `clients` and `exclusive_owners`:

| Column               | Purpose                                                       |
| -------------------- | ------------------------------------------------------------- |
| `deleted_at`         | Null means active. Indexed.                                   |
| `deleted_by_user_id` | Plain column, as on `properties`.                             |
| `erased_at`          | Set when personal details are wiped.                          |
| `phone_key`          | The number this contact claims. Null once released or erased. |

The unique rule moves from `(broker_id, phone)` to `(broker_id, phone_key)`.
The migration fills `phone_key` from `phone`. Every write to `phone` must also
set `phone_key`. Nulls don't clash, so a number can be reused while the old
contact keeps its own copy. This also keeps the rule in the Prisma schema; a
partial index would live outside it.

The migration only adds columns and swaps the unique index. Old code keeps
working until it creates a contact or changes a phone number, which would leave
`phone_key` empty or out of date, so **deploy the migration and backend
together**. After the old version stops, run a repair that sets `phone_key` from
`phone` on active contacts, and report any duplicates. Any other backend still
running old code against this database must be updated too. The database is shared, so
applying it needs the user's go-ahead.

## API

`:contact` is `clients` or the existing exclusive-owner route.

| Request                          | Result                                                                    |
| -------------------------------- | ------------------------------------------------------------------------- |
| `DELETE /:contact/:id`           | Marks deleted. Same path and response id as today.                        |
| `GET /:contact/:id`              | Also returns a deleted contact, with `deletedAt`. New for owner contacts. |
| `GET /:contact/deleted`          | Deleted, not erased. Paged and searchable, newest first.                  |
| `POST /:contact/:id/restore`     | Restores. Optional `phone` if the old one is taken.                       |
| `DELETE /:contact/:id/permanent` | Erases. 404 unless already deleted.                                       |

Permissions match today's delete. Contact data on deals, visits, tasks and
listings gains `deleted: boolean`.

## Affected modules

Checked against the code on 2026-12-17.

### Backend

| Module                            | Change                                                                                                                                                                                             |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `client`                          | Lists, search, lookup, attach, assign, duplicate checks, delete, restore, erase. Pipeline list. Owner-side deal list and offer answers. Client cards must not count open deals on deleted listings |
| `exclusive-owner`                 | Lists, lookup, duplicate checks, delete, restore, erase. Activity feed entries for these actions                                                                                                   |
| `earnings`                        | Use the shared rule in place of `liveLeadsWhere`                                                                                                                                                   |
| `dashboard`                       | Lead total, 30-day trend, stage counts, follow-ups, client counts on requests, "You represent" cards, owner's pending offers                                                                       |
| `profile`                         | Lead total uses the rule. "Clients served" still includes deleted clients                                                                                                                          |
| `property`                        | Owner display and edit rules, attached clients, search, people filters, portfolio and per-listing analytics, permanent delete                                                                      |
| `property-sale`, `representative` | Skip deals of deleted clients when closing open deals as lost                                                                                                                                      |
| `slot` (Visits)                   | Booking, rescheduling, client pickers, owner options, search, owner display                                                                                                                        |
| `task`                            | Link pickers and new links need active contacts. Existing links stay and show the label; editing such a task already works                                                                         |
| `team`, `admin`                   | Active and total lead counts use the rule                                                                                                                                                          |
| `prisma` seeds, `test`            | Set `phone_key` when creating contacts                                                                                                                                                             |

**No change:** `reminder` (cancelled visits don't fire), `notification`,
`activity-feed`, `referral`, `location`, `auth`, `rbac`, and won-deal counts on
broker profiles, which read `Deal` rows that are never removed.

### Frontend

| Area                                                          | Change                                                            |
| ------------------------------------------------------------- | ----------------------------------------------------------------- |
| Contacts                                                      | Deleted view, dialogs, restore, erase, deep links, summary counts |
| Add client / Add owner                                        | The phone-number choice, in every place these forms open          |
| Pipeline, Earnings                                            | Deleted label. No edit actions on those deals                     |
| Visits, Dashboard                                             | Deleted label on past visits                                      |
| My listings, property page, listing form, attach-owner dialog | "Deleted owner" with attach action                                |
| Property analytics                                            | Deleted label on closed deals                                     |
| Tasks                                                         | Deleted label on linked people                                    |
| Mock data and tests                                           | Same delete, restore and erase behaviour                          |

**Links by name:** some screens open a contact by name when they have no id. For
a deleted Ramesh this could open a different, active Ramesh. Deleted people
must link by id or not at all.

**Refreshing:** deleting a contact refreshes only the Contacts data today. One
shared helper must refresh contacts, Pipeline, visits, Earnings, Dashboard
(including its Redux data), listings, analytics, people filters, owner pickers
and task links. It is used after delete, restore, erase and Undo.

### Numbers that will shift once

Some totals count open deals on **deleted listings** today, while Pipeline and
Earnings don't. This affects client cards, the profile lead total, and the
dashboard, team and admin API totals. They may drop slightly on release, then
match. Won and lost totals don't change.

Deals with no client link are another possible mismatch: some screens count
them and Earnings doesn't. Count these rows, read-only, before building. If
there are any, decide how to handle them then.

**Permanent property delete** has the same fault: it removes lost deals. It
will be refused when the property has any closed deal, won or lost. The listing
stays in Deleted, as it already does for won deals.

## Screens (frontend)

**Contacts:** a Deleted view for the selected tab (Clients or Owners), following
the Deleted tab in My listings. Cards are read-only.

```
Clients   Owners                        [ Deleted ]

  Ramesh Kumar            Deleted 17 Dec 2026
  1 lost deal
  [ Restore ]   [ Erase details ]
```

**Delete client**

> **Delete Ramesh?**
> They move to Deleted, and you can restore them later. Their open deals leave
> your Pipeline and upcoming visits are cancelled. Won and lost deals stay in
> your reports.
> [Keep client] [Delete client]

**Delete owner**

> **Delete Suresh?**
> They move to Deleted, and you can restore them later. Their listings stay in
> My listings as "Deleted owner".
> [Keep owner] [Delete owner]

**Phone already used**

> **This number belongs to Ramesh, a client you deleted.**
> [This is a different person] [Restore Ramesh]

**Erase details**

> **Erase Ramesh's details?**
> This can't be undone. Their name, phone, email, photo and notes are removed.
> Deal amounts and dates stay in your reports. Text you typed in tasks isn't
> changed.
> [Cancel] [Erase details]

The delete toast offers **Undo**, as it does for listings. Undo is a normal
restore, so cancelled visits stay cancelled. After any of these actions, the
Contacts, Pipeline, Visits, Dashboard, Earnings and My listings data refreshes.

## Edge cases

- **Two requests at once:** delete, restore and erase update only if the
  contact is still in the expected state. The loser gets 404 or 409.
- **A sale racing a delete:** the deal ends either closed (and counted) or
  hidden. It must never be both open and shown for a deleted client.
- **Old links to a deleted contact:** "This client was deleted", with Restore.
- **Erased clients in reports:** shown as "Deleted client". Several may appear.
- **Contact belonging to another broker:** 404, as today.

## How we know it works

The main end-to-end test uses a broker with 2 won and 2 lost deals plus one open
deal, and compares Earnings before and after each step.

1. Delete a client with a lost deal: win rate stays 50% and lost count stays 2.
   The open deal leaves live totals.
2. Restore: every number returns to its starting value.
3. Delete again and erase: closed numbers are unchanged, and the name and phone
   appear nowhere in the records listed above.
4. Delete a client, then sell the property of their open deal to someone else:
   the deleted client's deal is not counted as lost.
5. Delete a client with a won deal: allowed, and commission is unchanged.
6. Dashboard, Pipeline and Earnings agree on open and closed counts.
7. Both choices work when a deleted contact's number is added again.
8. Delete an owner with one unsold and one sold listing: the first shows
   "Deleted owner" with no details in the API; the second keeps the name.
9. Every list and picker in the tables above leaves out deleted contacts.
10. A listing with a deleted owner can be edited and saved. Adding a client to
    it is refused until an owner is attached.
11. A started visit can still get an outcome after its client is deleted.
12. A booking and a delete at the same moment never leave an active visit for a
    deleted client.

`test/delete-rules.e2e-spec.ts` currently expects an owner's link to be cleared
on delete, so it changes to match. Database tests run only on the local test
database.

## Build order

1. Migration, the counting-rule helper and its use in every count.
2. Client delete, restore and phone reuse.
3. Owner contact delete, restore and display.
4. Erase, for both.
5. Frontend screens and messages.

Backend steps 1 to 4 ship before the frontend. The old delete messages are
slightly wrong until step 5, so release them close together.

## My calls, to check while reading

- Open deals of a deleted client are hidden, **not** marked lost.
- Cancelled visits don't come back on restore or Undo.
- Erase is only available after deleting, so it takes two deliberate steps.
- "Clients served" on the profile still counts deleted clients.
- Permanent property delete is also blocked by lost deals.

## Left to the builder

Helper and file names, index details, test layout, and how the Deleted view is
placed on small screens, within the existing design system.
