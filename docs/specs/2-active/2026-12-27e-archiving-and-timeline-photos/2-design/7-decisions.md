---
created: 2026-12-27
updated: 2026-12-28
---

# Design Decisions

D7 is settled. D1 to D6 are in [the requirements decisions](../1-requirements/decisions/1-index.md).

## D7: Should the exact photo count leave the unpushed commits before they go public? [resolved 2026-12-28]

### Decision

Option 1. The user: rewrite the commits, then push. The five unpushed commits were rewritten, and the number of requests came out with the photo count, since it hinted at the same size. The commit named below is the rewritten one, which no longer holds the number.

### Problem

Commit 255ed89 added the spec 2026-12-27f-scrolling-long-grids. Its 1-requirements.md, line 12, and 2-decisions.md, line 14, gave an exact number of photos. Line 21 of the first says Immich returned a timeline of that size, so it looked like the size of the user's own library. The commit was on this Mac alone, and the GitHub repo is public.

Scenario: a stranger opens the repo on GitHub after the branch is pushed.

### Option 1: Blur The Number, And Rewrite The Unpushed Commits

The stranger sees "tens of thousands of photos", in the files and in the history.

Pros
- The exact number is never published.

Cons
- Commit 255ed89 and those after it get new IDs, so review notes that name them need updating.

### Option 2: Push As It Is

The stranger sees the exact number.

Pros
- Nothing changes, and the measurement stays exact.

Cons
- It cannot be fully taken back once it is public.

### Recommendation

Option 1: the rewrite is small now, and impossible to do cleanly after a push.

## Assumptions

- Each press is an action of its own. When archiving works, deleting fails, and a second press deletes the rest, the undo takes back only that second press. If it should take back both, LastMove has to add up the presses made on one group.
- Immich's bulk PATCH /api/assets works as its v4.0.1 source says: it changes every photo or none, and refuses all of them when one is gone or locked. Nobody has run it. If it differs, archiving fails with a message, and deletes nothing.
- 500 photos in one bulk archive or tag call is safe, as it is in a delete. The v4.0.1 source sets no limit. If Immich is slow to answer, the batch has to shrink.
- The user renames the tag "cull" before culling with the new version. If they cull first, the page creates "to-be-deleted", and Immich cannot rename "cull" to a name in use. They then have to tag the old photos by hand.
- Nothing else in Immich changes a photo between the recheck and the move, which are seconds apart at most. If something does, that change is not seen, as with a delete today.
