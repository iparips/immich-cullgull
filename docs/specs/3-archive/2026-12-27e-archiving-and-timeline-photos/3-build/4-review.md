---
created: 2026-12-27
updated: 2026-12-28
---

# Build Review Notes

## Build Review

2026-12-27. The verdict was not ready, with four findings. Three were fixed and one was parked as D7. The user settled it on 2026-12-28, so all four are fixed and the build is ready.

Test coverage is in [5-review-test-coverage.md](5-review-test-coverage.md). Line numbers are those of commit 9b9eb6e, before the fixes.

### Build-1: A failed trash check after archiving lost the undo [fixed]

src/server/moves/photo-mover.ts:29 archives, then calls PhotoTrasher.trash, which asks Immich again whether its trash is on. When that request failed, PhotoMover.applyMarks threw. The page showed only the error: the archived photos left the album with no report and no undo. A scratch test confirmed it. The design wants "1 photo archived. 2 photos still in the album" with the reason.

Fixed: PhotoMover.trashAfterArchiving reports the failure in the outcome, so the undo is offered. The refusal now reads "Immich's trash is turned off, so nothing was deleted.", since "Nothing was moved" would be untrue after archiving. A new case in photo-mover.test.ts covers it.

### Build-2: An unpushed commit may give the user's library size [fixed]

Commit 255ed89 added the spec 2026-12-27f-scrolling-long-grids. Two of its files, 1-requirements.md line 12 and 2-decisions.md line 14, gave an exact photo count. Line 21 of the first says Immich returned a timeline of that size, so it looked like the user's own. The build prompt forbids a library size, and the repo is public.

Fixed: the user chose to blur the count and rewrite the unpushed commits before the push, as D7 in [7-decisions.md](../2-design/7-decisions.md) records.

### Build-3: Two session tests hid what they check [fixed]

- session-photo-mover.test.ts:175 tests a failed delete with an outcome that holds no failure, and did not check the message.
- cull-session-factory.test.ts:95 built its expected request from the session under test. The unit test rules ask for a plain object.

Fixed: the first has a failure and checks the message, and the second writes its expected request out.

### Build-4: A test helper kept the old button's name [fixed]

compare-view.test.tsx:17 named the button that finishes a group getDeleteButton, though it can now archive alone. A rename covers derived helpers too.

Fixed: it is getFinishButton.

### Checks

| Check             | Result                                                                                                            |
|-------------------|-------------------------------------------------------------------------------------------------------------------|
| Spec delta        | Build-1. The rest follows the design, and the handoff's departures hold                                           |
| Unrequested edits | Build-2. Commits 7542b49 and 255ed89 also carry documents of two other specs, view addresses and long grids       |
| New branch tests  | Build-1 and Build-3, and small gaps listed in the coverage file                                                   |
| Leftovers         | Pass: no TODOs, debug logging, local paths or old names                                                           |
| Rules             | Build-3 and Build-4                                                                                               |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                               |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The source holds no lint, type or fallow ignores             |
| Line moves        | Pass: each of the three cleared findings pulled out one job, the changes or services that move photos             |
| Gate              | Pass: `bun run verify` on the final tree, 542 tests                                                               |

The page was not opened in a browser, and nothing was sent to a real Immich.

### Pre-existing

- src/page/session/group-mover.ts:17 saves a finished group as looked at while isMoving is false. An "Undo" of the press before, pressed in that moment, can clear the new press's undo when it ends. SessionTrasher had the same gap.
