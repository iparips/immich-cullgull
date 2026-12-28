---
created: 2026-12-28
updated: 2026-12-28
---

# Build Review Notes: Thumbnail Size

## Build Review

2026-12-28. The verdict was not ready, with three findings. Two gaps in the tests are fixed and one finding is rejected, so the build is ready. The production code needed no change.

Breaking the code on purpose in 22 places left 6 breaks that no test noticed. Build-1 and Build-2 cover four of them. The other two are named as gaps in [6-review-test-coverage.md](6-review-test-coverage.md).

### Build-1: No test saw the screen's pixel density reach the grid [fixed]

src/page/views/grid/photo-cells.tsx:64 passes window.devicePixelRatio to ThumbnailSize.getImageSize. With 1 in its place, all 345 tests of the grid still passed. A high-density screen would then show stretched thumbnails from 176 to 240 pixels.

Fixed: grid-thumbnail-size.test.tsx opens the grid at 176 pixels on a 2x screen, and expects previews.

### Build-2: No test saw the slider's range or step [fixed]

In src/page/views/grid/console/size-slider.tsx:21-23, the min, max and step could each change with no test failing. A lower min would draw photos smaller than the labels allow for.

Fixed: size-slider.test.tsx checks all three.

### Build-3: A click on the label leaves the focus on the slider [rejected]

In headless Chrome, a click on the words "Thumbnail size" gave the slider the focus and kept it there. The grid's shortcuts then wait for a click elsewhere.

Rejected: the requirement covers a slider moved with the mouse, and this click moves nothing. It is what a browser does with any label.

### Checks

| Check             | Result                                                                                               |
|-------------------|------------------------------------------------------------------------------------------------------|
| Spec delta        | Pass. The styles of .cell-image came a commit later than designed, as the handoff says               |
| Unrequested edits | Pass: none found in the diff from 22334a0                                                            |
| New branch tests  | Pass: every new branch has a test. Build-1 and Build-2 were values passed on                         |
| Leftovers         | Pass: no TODOs, debug logging or private details                                                     |
| Rules             | Pass: read against the code-generation and code-unit-tests skills                                    |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                  |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The diff adds no lint, type or fallow ignores   |
| Line moves        | Pass: SizeSlider taking its props whole, the one finding cleared, reads as plainly as before         |
| Gate              | Pass: bun run verify after the last fix, with 1467 tests                                             |

### Checked In Headless Chrome

The real AlbumGrid ran with 1000 made-up photos on a 2x screen, in a window 1440 pixels wide:

- A drag to the largest size and back kept the focused photo in view at every step sampled. This held with and without months, and in a window 600 pixels tall.
- With no focus, the first photo of the top row went from 315 to 312 at the largest, and to 310 once back.
- A drag released below the slider gave up the focus.
- At the largest size, all five previews drawn had loaded.
- No label left its cell, and a window 420 pixels wide did not scroll sideways.

### Not Checked

- The page against a real Immich, and how smooth a drag feels. The [acceptance criteria](../1-requirements/3-acceptance-criteria.md) cover both by hand.

### Open questions

None.

### Pre-existing

None.
