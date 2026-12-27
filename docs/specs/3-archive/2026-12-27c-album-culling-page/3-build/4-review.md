---
created: 2026-12-27
updated: 2026-12-27
---

# Build Review Notes

## Build Review

2026-12-27. The verdict was not ready, with eight findings. All eight are fixed and none is parked, so the build is ready.

Test coverage is in [review-test-coverage](review-test-coverage/1-index.md). Line numbers are those of commit dcc6b8f, before the fixes.

### Build-1: Failed picks could leave the wrong pick showing [fixed]

src/page/session/pick-saver.ts:23 undid a failed change by showing its opposite. Picking then unpicking a photo while Immich was down left it showing as picked. When only the first of three quick changes failed, a photo Immich held as picked showed as unpicked. RestTrasher.trash reads the picks again, so no picked photo could be trashed.

Fixed: PickSaver.setPicked remembers what Immich holds, and goes back to that once the photo's last change fails. Tests are in src/page/session/tests/pick-saver.test.ts.

### Build-2: A pick made while the album reloads was lost from view [fixed]

src/page/session/session-trasher.ts:54 reloads the album after some photos are kept, but isTrashing was already false. A pick made meanwhile reached Immich, then the older answer replaced it on the page. The interface says every change is ignored until the trash is done.

Fixed: SessionTrasher.reloadAlbum holds isTrashing true until the album is read.

### Build-3: A blurrier version could cover the preview when zoomed [fixed]

src/compare/layer-chooser.ts:8 chose the full layer even when it was narrower than the preview. With a low FULL_SIZE_MEMORY_GB, a large group opens photos narrower than the usual 1440 pixel preview. A photo of unknown size opens as a single pixel, so zooming would show one flat colour. The design says a tile draws the best version it has.

Fixed: LayerChooser.choose keeps the preview unless the opened photo is wider.

### Build-4: Showing hidden photos moved the focus to another photo [fixed]

src/page/hooks/use-photo-list.ts:33 held the focus as a position. With a hidden and c focused, Shift+H moved the focus to b, so P would pick the wrong photo.

Fixed: usePhotoList holds the photo's ID, and uses its position only once that photo has gone.

### Build-5: Photos could follow the pointer with no button held [fixed]

src/page/viewport/viewport-gestures.ts:57 ended a drag only on pointerup inside the area. A press at the edge, released outside before the drag began, left the photos moving with the pointer.

Fixed: ViewportGestures.drag ends when no button is held.

### Build-6: Only the button stopped a delete with no pick [fixed]

GroupRest.canBeTrashed, at src/culling/group-rest.ts:20, was called by nothing but its own tests. SessionTrasher.trashRestOfGroup sent the request whatever the group held, and relied on the button and the server to refuse.

Fixed: SessionTrasher.trashRestOfGroup now asks GroupRest.canBeTrashed first.

### Build-7: Tests built expected values with builders [fixed]

src/culling/tests/cull-state.test.ts:58, 67, 131 and 143, and one test in album-grid.test.tsx, used aState or aGroup in an assertion. The unit test rules forbid it, since a builder hides what is expected.

Fixed: those expectations are written out in full.

### Build-8: CullState sorted an array it was passed [fixed]

src/culling/cull-state.ts:83 called sort on its parameter, against the rule that no method changes one. Both callers passed a fresh array, so nothing broke.

Fixed: CullState.sortByFirstPhoto uses toSorted.

### Checks

| Check             | Result                                                                                                  |
|-------------------|---------------------------------------------------------------------------------------------------------|
| Spec delta        | Build-2, Build-3 and Build-6. The departures listed in the handoff hold, bar the one Build-2 corrects   |
| Unrequested edits | Pass                                                                                                    |
| New branch tests  | Pass, with small gaps listed in the coverage index                                                      |
| Leftovers         | Pass: no TODOs, debug logging, local paths or real addresses                                            |
| Rules             | Build-7 and Build-8                                                                                     |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                     |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The source holds no lint or fallow ignores         |
| Line moves        | Pass: the classes under src/page/session each do one job, and no split only moved lines                 |
| Gate              | Pass: `bun run verify` on the final tree, 335 tests                                                     |

The server was also run once against a made-up Immich. Reading, picking, trashing, refusals and an image redirect all worked, and the key stayed out of every response and log line. The fixes were not tried in a browser.

### Open questions

- Should the page warn before it closes while picks are still saving? They save one at a time, so closing the tab, or "Choose another album", straight after several quick picks can lose the last ones.

### Pre-existing

- None. The branch starts the codebase.
