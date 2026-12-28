---
created: 2026-12-28
updated: 2026-12-28
---

# Build Review Notes

## Build Review

2026-12-28. The verdict was not ready, with two findings. Both are fixed, and the build is ready for its pull request.

Test coverage is in [review-test-coverage](review-test-coverage/1-index.md).

### Build-1: A move could wipe the report of an add [fixed]

SessionAlbumAdder (Culling Page, new) lets an add run while photos move, at src/page/session/session-album-adder.ts:7. When the add finished first, two moves then replaced the page's message with their own. A refused add, such as one with a missing permission, went by unseen.

- An undo of a delete or an archive: SessionUndoer.undoMove (Culling Page) set the message, whether it worked or failed.
- "Delete the unpicked" of a group, when the user goes back to the grid before it ends: GroupMover.moveOn (Culling Page) cleared the message.

Fixed: SessionUndoer.undoMove adds to the message. GroupMover.moveOn takes the message to show, and SessionPhotoMover.trashGroupUnpicked (Culling Page) passes on the present one. Three new cases in session-album-adder.test.ts cover them. The two on undo failed before the fix, and the one on groups fails with its line put back.

### Build-2: An add of over 100,000 photos would be reported as failed [fixed]

AddedAlbums.mergeAdd (Culling Page, new) passed one argument for each photo to Object.assign, at src/page/session/added-albums.ts:24. In Node, 100,000 arguments worked and 120,000 threw a RangeError. The page would then say that the photos were not added, though Immich had them. Shift-click can select that many in the timeline of a large library.

Fixed: the names are built with Object.fromEntries. A run with 300,000 photos passed. It was not kept as a test, since it covers no branch of its own.

### Checks

| Check             | Result                                                                                                    |
|-------------------|-----------------------------------------------------------------------------------------------------------|
| Spec delta        | Pass after Build-1. The handoff's departures hold. GroupMover.moveOn's new parameter is only here         |
| Unrequested edits | Pass: none found in the diff from af21e32                                                                 |
| New branch tests  | Pass: every branch the build added is covered. Seven lines were broken on purpose, and each failed a test |
| Leftovers         | Pass: no TODOs, debug logging or private paths in the added lines                                         |
| Rules             | Pass: read against the code-generation and code-unit-tests skills                                         |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                       |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The diff adds no lint, type or fallow ignores        |
| Line moves        | Pass: mockAlbums and buildAlbumAddServices each have a clear name. Build-2 changed the other              |
| Gate              | Pass: bun run verify after the last fix, with 905 tests                                                   |

### Not Checked

- The Chrome checks in the handoff were not repeated. The fixes change no markup, style or key.
- What the design says of Immich v4.0.1 was taken as read, and no real Immich was asked. The [acceptance criteria](../1-requirements/3-acceptance-criteria.md) are still to be run by hand.

### Open questions

None.

### Pre-existing

None.
