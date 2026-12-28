---
created: 2026-12-28
updated: 2026-12-28
---

# Build Review Notes

## Build Review

2026-12-28. Not ready as built. Four findings: three fixed and one rejected, none parked, so the build is now ready.

### Build-1: A crop that Immich had stored could be reported as failed [fixed]

RedrawWaiter.run in src/server/crops/redraw-waiter.ts reads the photo up to 60 times after it sends the edit. One failed read threw, so the page showed an error and kept the tool open, although the crop was saved. No undo step was added. Saving again would then have made Undo go back to the new crop, not to the photo before it.

Fixed: a read that fails is tried again until the 30 seconds are up, and the same holds for undoing an edit. When no read succeeds, the page says: "Immich took the change, but then stopped answering. Reload the page in a moment." Two tests cover it. After an Undo, the page still puts "The crop could not be undone." before that text. The messages in [5-the-tool.md](../2-design/5-the-tool.md#messages) do not list this text yet.

### Build-2: Undo in the grid took the original out of the selection [fixed]

The test plan says that an original selected in the grid stays selected once its crop is undone there. usePhotoSelection in src/page/hooks/grid/use-photo-selection.ts held the new photo's ID, which had gone, so nothing was selected. No test covered this case, and one written for the review failed.

Fixed: usePhotoSelection leads each selected ID through ReplacedPhotos.find, and the new test in cropping-a-photo.test.tsx passes. The design's files do not name this hook.

### Build-3: No test kept another photo looked at through a swap [fixed]

PhotoReplacement.replaceIn in src/culling/photo-replacement.ts keeps the looked-at IDs of the other photos. Its tests marked only the replaced photo as looked at, so losing the others would have passed.

Fixed: the test in photo-replacement.test.ts marks a second photo too.

### Build-4: Undoing a new photo can be reported as failed after it worked [rejected]

PhotoReplacer.undo in src/server/crops/replacing/photo-replacer.ts reads the original last. If only that read fails, the page says that the crop could not be undone.

Rejected: nothing is lost. SessionCropper.undo then reads the album again, which shows the original, and the design makes a second press of Undo safe.

### Checks

| Check             | Result                                                                                                       |
|-------------------|--------------------------------------------------------------------------------------------------------------|
| Spec delta        | Build-2. The rest matches the design, or a departure that the handoff gives a sound reason for               |
| Unrequested edits | Pass: none found in the diff from 0dbbb16                                                                    |
| New branch tests  | Build-1, Build-2 and Build-3. See [the coverage](5-review-test-coverage.md)                                  |
| Leftovers         | Pass: no TODOs, debug logging or private details                                                             |
| Rules             | Pass: read against the code-generation and code-unit-tests skills                                            |
| Repo rules        | Not applicable: the repo names no repo_review_rules                                                          |
| Suppressions      | Not applicable: the repo names no repo_review_rules. The diff adds no lint, type, coverage or fallow ignores |
| Line moves        | Pass: each split the handoff lists has a job of its own and a name that says it                              |
| Gate              | Pass: bun run build after the last fix, with 1849 tests                                                      |

### Checked Beyond The Tests

- The levelled picture was compared with a separate calculation of where each pixel should come from. All 48 pairs of flip, turn and tilt tried agreed, to within 4 of 255.
- exiftool read back every detail that DetailsXmp writes, the signs of the place included.
- Immich v4.0.1's source agrees with the code on the order of edits, the axes of a flip, the bounds of a crop, and the sending of a preview when it has no full size.

This review opened no browser, and no real Immich has saved a crop.

### Open Questions

None.

### Pre-existing

None found.
