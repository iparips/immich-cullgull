---
created: 2026-12-28
updated: 2026-12-28
---

# Build Review Notes

## Build Review

2026-12-28. The verdict is ready, and nothing is left open. The review covers commit b35c9b8, which holds all of this spec's code.

No findings.

Test coverage is in [4-review-test-coverage.md](4-review-test-coverage.md).

### Checks

| Check             | Result                                                                                                      |
|-------------------|-------------------------------------------------------------------------------------------------------------|
| Spec delta        | Pass: every line of the scope and of 4-changed-files.md is in the code or the README                        |
| Unrequested edits | Pass: none in b35c9b8. Commit c7737da, the grid scroll fix, is outside this spec, as the handoff says       |
| New branch tests  | Pass: seven deliberate breaks of the new code each failed a test. Small gaps are in the coverage file       |
| Leftovers         | Pass: no TODOs, debug logging or local paths, and no C or Shift+C left in the README or the page            |
| Rules             | Pass: checked against the code-generation and code-unit-tests skills                                        |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                         |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The diff adds no lint, type or fallow ignores          |
| Line moves        | Pass: the handoff lists no cleared findings, and CullShortcuts has two callers                              |
| Gate              | Pass: `bun run verify`, 599 tests. The review changed no code                                               |

### X And U Against A Real Session

The committed tests replace CullSession.toggleMark with a mock. So a throwaway test drove the grid with a real session and a made-up server, pressing X, X, U, U on three selected photos, one of them a culled favourite.

- The second X and the second U changed nothing, and sent nothing.
- The favourite became picked after U.
- All three stayed selected. With only the unpicked showing, the favourite left the selection, as the scope says.

The page was not opened in a browser, and nothing was sent to a real Immich. The checks in [3-acceptance-criteria.md](../1-requirements/3-acceptance-criteria.md) are still to be run by hand.

### Pre-existing

- src/page/hooks/grid/drawing/grid-scroller.ts:54 may still undo a scroll when the layout changes before the scroll's event arrives. Commit c7737da fixes only the case where the layout stays the same. This comes from reading the code, and was not reproduced.
