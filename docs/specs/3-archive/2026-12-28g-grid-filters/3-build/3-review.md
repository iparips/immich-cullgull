---
created: 2026-12-28
updated: 2026-12-28
---

# Build Review Notes: Grid Filters

## Build Review

2026-12-28. The verdict was not ready, with three findings, all in the tests. All are fixed, and the build is ready. The production code needed no change.

Breaking the code on purpose in 25 places left 12 breaks that no test noticed. After the fixes, every one fails a test. Test coverage is in [4-review-test-coverage.md](4-review-test-coverage.md).

### Build-1: No test saw what the dropdowns show [fixed]

The old test checked which filter button was pressed, and nothing replaced it. In src/page/views/grid/console/filter-controls.tsx:30-46, each dropdown could show the wrong choice. Landscape could also be labelled Portrait. The order dropdown, at src/page/views/grid/console/view-section.tsx:35, had the same gap.

Fixed: filter-controls.test.tsx checks the three choices shown and the orientations offered. view-section.test.tsx checks the order shown.

### Build-2: The planned photo that is starred and picked was missing [fixed]

[The test plan](../2-design/unit-tests/2-culling.md) for PhotoFilter.passes (Culling, new) lists five photos, and src/culling/tests/photo-filter.test.ts held four. Starred could leave out picked photos, as could Starred or Picked leave out photos that are both, and no test failed. Those photos are most of what the photo frame needs.

Fixed: the test holds all five.

### Build-3: Three rules said to be covered were not [fixed]

[The test plan](../2-design/unit-tests/3-page.md) relies on existing tests for the lines that read the filter from its new place. These could break unnoticed:

- src/page/hooks/grid/use-album-grid.ts:62 - "Auto group" keeps to the year chosen
- src/page/views/grid/album-grid.tsx:28 - a new year scrolls to the focused photo
- src/page/views/album-view.tsx:69 - the open photo stays listed once it no longer passes

Fixed: one new case for each, in view-section.test.tsx, grid-drawing.test.tsx and album-view.test.tsx.

### Checks

| Check             | Result                                                                                             |
|-------------------|----------------------------------------------------------------------------------------------------|
| Spec delta        | Pass. The handoff's three departures hold, and the README matches the design's text                |
| Unrequested edits | Pass: none found in the diff from a8b810e                                                          |
| New branch tests  | Pass after Build-1, Build-2 and Build-3                                                            |
| Leftovers         | Pass: no TODOs, debug logging or private paths, and no old names left in src or the README         |
| Rules             | Pass: read against the code-generation and code-unit-tests skills                                  |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The diff adds no lint, type or fallow ignores |
| Line moves        | Pass: ViewBlock has three uses, GroupControls names a block, and buildArranging was there before   |
| Gate              | Pass: bun run verify after the last fix, with 1254 tests                                           |

### Not Checked

- Choosing from a real dropdown with the mouse. The [acceptance criteria](../1-requirements/2-acceptance-criteria.md) cover it by hand.
- The page against a real Immich. In headless Chrome, a still copy of the console showed three separate blocks. "Delete the 1250 unpicked of 2024 (1120 hidden)" fitted its button on two lines.

### Open questions

None.

### Pre-existing

None.
