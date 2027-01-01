---
created: 2027-01-01
updated: 2027-01-01
---

# Build Review Notes

## Build Review

2027-01-01. Verdict: ready once its 4 findings are fixed. All are fixed, so the stage is now ready. [5-review-test-coverage.md](5-review-test-coverage.md) has the coverage.

### Build-1: No test failed without the class of a culled photo [fixed]

src/culling/page/views/grid/album-cell.tsx:20-26 was rewritten to return a list of classes. With "culled" taken out of it, every test of the page's views still passed. A culled photo's picture would have stopped fading.

Fixed: album-cell.test.tsx, a new file in grid/tests, has a case for it. It fails without the class.

### Build-2: No test failed when every cell was redrawn [fixed]

The design says that moving the focus redraws two cells and not hundreds. That rests on memo around AlbumCell (Culling), and on giving it only values that compare equal. With memo taken away, every test of the page's views still passed.

Fixed: album-cell.test.tsx moves the focus and checks that only two photos are redrawn. It fails without memo.

### Build-3: The comment on the group colours was lost [fixed]

src/culling/page/styles.css:176 had "One pastel per group, repeating. GroupColour gives out the names." It went with the grid's rules above it, and is in neither file. 5-tasks.md moves lines 190-253, and the comment was on line 254.

Fixed: the comment is back above .group-colour-0.

### Build-4: A function type had no Fn suffix [fixed]

src/shared/photo-grid/cells/cell-image.tsx:6 named a function type GetImageUrl. The code-generation skill asks for the suffix on a function type, and the repo's own FetchFn and ChangeDraftFn have it.

Fixed: it is GetImageUrlFn in the code. [3-interfaces.md](../1-design/3-interfaces.md) still has the name as designed. The type is not exported from the package, so Ungrouped is not affected.

### Checks

| Check             | Result                                                                                                                                                   |
|-------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------|
| Spec delta        | Pass. Each move, interface, export, style and doc change of the design is in the code. The handoff's two departures hold                                 |
| Unrequested edits | Build-3. Nothing else changed beyond the design                                                                                                          |
| New branch tests  | Build-1 and Build-2. 18 deliberate breakages were each run against the tests of the views and the shared packages. The other 16 each failed at least one |
| Leftovers         | Pass. No TODO, logging, local path, or old name                                                                                                          |
| Rules             | Build-4. PhotoGrid (Shared, new) is over 20 lines, within the 60 the repo allows a component                                                             |
| Repo rules        | Not applicable: the repo names no doc of review rules                                                                                                    |
| Suppressions      | Not applicable, for the same reason. The diff adds none                                                                                                  |
| Line moves        | Pass. The handoff lists no cleared finding. usePhotoGrid and PhotoGrid (Shared, new) each do a job of their own                                          |
| Gate              | Pass. Every step of `bun run build`, after the last fix, with 2101 tests in 238 files                                                                    |

The styles were compared by reading. No rule that moved shares an element, a property and a weight with one of culling's that used to come before it. The comparison in Chrome that the handoff describes was not repeated.

### Open questions

None.

### Pre-existing

- Two comments in src/shared/grid.css still speak of culling: the slider is "as wide as the console", and the menu scrolls in a window "too low for both lists". The design moves them as they are.
