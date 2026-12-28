---
created: 2026-12-28
updated: 2026-12-28
---

# Build Review Notes

## Build Review

2026-12-28. The verdict was not ready, with three findings. All are fixed, and the build is ready for its pull request.

Test coverage is in [review-test-coverage](review-test-coverage/1-index.md).

### Build-1: An email address became a web link [fixed]

src/server/weekly-picks/web-address.ts:12, WebAddress.findFull. Given "someone@example.org", it returned "https://someone@example.org", which leads to a page the screenshot never showed. D1 allows only an address shown in full. The mailto: form was already refused. A host cut short after a dot, as in "https://books.example.", passed too.

Fixed: WebAddress.isWhole refuses an address with a user name, and a host that ends in a dot. Two new cases failed before the fix. The rules in 3-reading-screenshots.md do not name these two.

### Build-2: Three behaviours could break with every test passing [fixed]

Each line was broken on purpose, and no test failed:

- src/server/weekly-picks/weekly-picks-reader.ts:58: cancelling stops the request that merges repeats.
- src/page/hooks/weekly-picks/use-focus-after-large.ts:11: the screenshot that was large is scrolled into view.
- src/mistral/mistral-request-sender.ts:81: an aborted wait leaves no timer behind.

Fixed: each has a test, seen to fail with its line broken.

### Build-3: A method named sort also called Mistral [fixed]

src/server/weekly-picks/weekly-picks-reader.ts:47. WeeklyPicksReader.sort sent the merge request, and its name hid that. The naming rules ask for every effect a method has.

Fixed: renamed to WeeklyPicksReader.mergeAndSort. The handoff still has the old name.

### Checks

| Check             | Result                                                                                                                            |
|-------------------|-----------------------------------------------------------------------------------------------------------------------------------|
| Spec delta        | Pass after Build-1. The handoff's departures are in the design                                                                    |
| Unrequested edits | Pass: none found in the diff from ab89dd6                                                                                         |
| New branch tests  | Pass after Build-2                                                                                                                |
| Leftovers         | Pass: no TODOs, debug logging or private paths in the added source                                                                |
| Rules             | Pass after Build-3                                                                                                                |
| Repo rules        | Not applicable: the repo names no review rules                                                                                    |
| Suppressions      | Not applicable for the same reason. The diff adds none                                                                            |
| Line moves        | Pass: buildPlaceChanges and WeeklyPicksScreen exist for the line limits, but each has one job. The GridOpener type hides no fault |
| Gate              | Pass: every step of `bun run verify` on the final code, run side by side, with prettier checking in place of writing              |

The browser checks in the handoff were read, not repeated.

### Open questions

- When every answer is unusable, the screen says "Nothing found in any of the screenshots." and then that the answers could not be used. The design asks for both lines, though the first is not quite true. Should it go when no screenshot was read as holding nothing?

### Pre-existing

None found.
