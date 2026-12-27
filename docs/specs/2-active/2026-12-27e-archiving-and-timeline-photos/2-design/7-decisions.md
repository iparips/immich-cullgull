---
created: 2026-12-27
updated: 2026-12-27
---

# Design Decisions

No decision is open. D1 to D6 are in [the requirements decisions](../1-requirements/decisions/1-index.md).

## Assumptions

- Each press is an action of its own. When archiving works, deleting fails, and a second press deletes the rest, the undo takes back only that second press. If it should take back both, LastMove has to add up the presses made on one group.
- Immich's bulk PATCH /api/assets works as its v4.0.1 source says: it changes every photo or none, and refuses all of them when one is gone or locked. Nobody has run it. If it differs, archiving fails with a message, and deletes nothing.
- 500 photos in one bulk archive or tag call is safe, as it is in a delete. The v4.0.1 source sets no limit. If Immich is slow to answer, the batch has to shrink.
- The user renames the tag "cull" before culling with the new version. If they cull first, the page creates "to-be-deleted", and Immich cannot rename "cull" to a name in use. They then have to tag the old photos by hand.
- Nothing else in Immich changes a photo between the recheck and the move, which are seconds apart at most. If something does, that change is not seen, as with a delete today.
