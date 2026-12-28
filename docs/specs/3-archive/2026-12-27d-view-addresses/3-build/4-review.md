---
created: 2026-12-28
updated: 2026-12-28
---

# Build Review Notes: View Addresses

## Build Review

2026-12-28. The verdict was not ready, with two findings: one fault in the page, and five rules that no test held. Both are fixed, and the build is ready.

Breaking the code on purpose in 28 places left eight breaks that no test noticed. Five are Build-2, and the other three are under [Gaps](review-test-coverage/1-index.md#gaps). Test coverage is in [review-test-coverage](review-test-coverage/1-index.md).

### Build-1: Going back to a photo deleted in the grid lost the user's place [fixed]

The user opens a photo, returns to the grid, deletes that photo there, then presses the browser's back button. The grid shows with the reason, but starts at the first photo of the album. At src/page/hooks/use-screen.ts:34, useScreen (page) still named the deleted photo as the one last viewed, which hid the place where the grid was left. The requirements ask for "the photo last viewed, or else where the grid was".

Fixed: dropGoneViewed (page, new), in the same file, forgets a viewed photo that has left the album. A new case in address-moves.test.tsx failed before the fix.

### Build-2: Five rules could break with every test still passing [fixed]

- src/page/hooks/address/use-missing-view.ts:44 - after archiving the last photo listed, the one before it shows. The build removed the old test of this from photo-view.test.tsx.
- src/page/hooks/address/use-missing-view.ts:42 - an open photo that the filter hides by now still leads to the one after it.
- src/page/hooks/address/use-missing-view.ts:53 - a photo that went at the same time is skipped.
- src/page/address/album-navigator.ts:34 - taking the last photo out of a comparison pushes the grid, so going back shows that photo again.
- src/culling/cull-state.ts:126 - finishing a group keeps another one selected. The test in cull-state.test.ts finished the first of two groups, where the wrong code selects the same group.

Fixed: three new cases in archiving-a-photo.test.tsx and one in address-moves.test.tsx. The case in cull-state.test.ts now finishes the second group. Each fails when its line is broken.

### Checks

| Check             | Result                                                                                                     |
|-------------------|------------------------------------------------------------------------------------------------------------|
| Spec delta        | Pass after Build-1. The handoff's five departures hold, and the README text is now in docs/user            |
| Unrequested edits | Pass: none found in the five build commits                                                                 |
| New branch tests  | Pass after Build-2                                                                                         |
| Leftovers         | Pass: no TODOs, debug logging or private paths                                                             |
| Rules             | Pass: read against the code-generation and code-unit-tests skills                                          |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                        |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The diff adds no lint, type or fallow ignores         |
| Line moves        | Pass: each split listed in the handoff names a job of its own, and noEmit removes the cause of its finding |
| Gate              | Pass: each step of bun run verify after the last fix, with 1403 tests. See Not Checked for the format step |

### Not Checked

- The format step ran as a check on the changed source files alone. The gate's own command rewrites every file, and another session was editing specs in this checkout.
- The page in a real browser. The handoff covers the build there, but Build-1 was checked only in tests.
- The four [acceptance criteria](../1-requirements/2-acceptance-criteria.md), which are for the user to run.

### Open questions

None.

### Pre-existing

- src/page/views holds 11 files, over the limit of 10 in the code-generation skill. It held 10 before AlbumScreen (page, new), which the design put there.
