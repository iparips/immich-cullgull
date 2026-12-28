---
created: 2026-12-28
updated: 2026-12-28
---

# Build Order

Each step is one commit that leaves the tests green. fallow fails code that nothing uses, so each step brings its own callers. ESLint allows 120 lines of code a file, and three files are near that.

1. The picture version: Photo.pictureVersion, AssetSearcher through PhotoBuilder, PageApi.getImageUrl, and AlbumScreen's key. An edit made in Immich then shows after the album is read again.
2. Wiring: MarkRepositoryFactory takes buildMarkRepository out of src/main.ts, which has 119 lines, with the tag names as constants. MarkChangesFactory takes buildMarkChanges out of CullSessionFactory, and SessionUndoer takes its undoers as one object, with no change in behaviour.
3. An untilted crop, end to end: src/cropping, the crop models in src/wire, AssetReader, EditRepository, ImmichError.reason, CropService with PhotoEditor, the routes, the session and the tool with its shapes, zoom and Undo. The tool has no tilt yet, and a live photo gets Immich's own refusal.
4. A tilted crop, end to end: sharp, src/levelling, AssetUploader, PhotoReplacer and its parts, ReplacedPhotos and the address, the slider, its keys, the finer grid and the warnings.

Steps 3 and 4 are large. Within each, the server's half cannot go in first on its own, since fallow would report it as unused.

## Dependencies

package.json gains "sharp": "^0.35.6" and "react-easy-crop": "^6.3.0" under dependencies, in the step that first uses each. Both were tried with Bun 1.3.13 outside this repo, sharp by running it and react-easy-crop by building it with this repo's build flags.

## Logging

| Priority | Point                         | Level | Message shape                                          |
|----------|-------------------------------|-------|--------------------------------------------------------|
| 1        | AnswerLogger.log, half saved  | ERROR | Crop half saved: photo ID, now ID, cause: CAUSE        |
| 2        | PageServer.answerError        | WARN  | Refused: METHOD PATH, REASON                           |
| 3        | PageServer.answerError        | ERROR | Immich call failed: METHOD PATH, status STATUS: REASON |
| 4        | AnswerLogger.log, undone      | INFO  | Crop undone: photo ID, now ID                          |
| 5        | AnswerLogger.log, not redrawn | WARN  | Crop not redrawn yet: photo ID                         |
| 6        | AnswerLogger.log, saved       | INFO  | Cropped: photo ID, now ID                              |

A CropOutcome.failure is half saved for the kind replacement, and not redrawn for the kind edit. An undo with a failure in its answer is logged at WARN, with the cause. The two lines from PageServer.answerError exist already. CropRefusal joins the first of them.

## Text For AGENTS.md

In step 4 the bullet on packages gains src/levelling:

> - src/immich, src/levelling, src/mistral and src/server run in Bun. Everything the page imports must stay free of them.

## Text For The Docs

Step 3 leaves out what only step 4 makes true.

README.md, a bullet in Other Jobs under Ways to Use It, after sorting photos into albums:

> - Crop a photo to a set shape, and level its horizon. See [Cropping and Straightening](docs/user/2-culling-an-album.md#cropping-and-straightening).

README.md, a row in the table of API key permissions:

> | Cropping and straightening (optional) | asset.upload, asset.edit.get, asset.edit.create, asset.edit.delete, asset.update |

README.md stays within 120 lines, so the detail goes in docs/user, and the table's row on making a new album joins the one on adding photos to albums. In its bullet on forgiving: "Undo steps back through culls, deletes, archives and crops, and deleted photos wait in Immich's trash."

docs/user/1-index.md, where it describes the page on culling an album: "and finishing a group" becomes "finishing a group, and cropping a photo".

docs/user/4-keyboard-shortcuts.md: a row "C" with "Crop" under One photo. Each cell of Z becomes "Undo the last cull, delete, archive, removal or crop". Under the table: "The crop tool has keys of its own. Press ? there to list them."

docs/user/5-deleting-and-restoring.md, the first sentence under Undo:

> The undo button, in every view, takes back the latest cull, delete, archive, crop or removal from an album, then the one before it.

docs/user/2-culling-an-album.md, two bullets of The Sections of Buttons:

> - Commit deletes the photos you marked, or archives those open or selected, at once. In the grid it also sends selected screenshots to be summarised, and with one photo open it holds the crop tool.
> - Undo takes back the culls, deletes, archives, crops and removals from an album one at a time, the latest first.

docs/user/2-culling-an-album.md, after Culls:

> ## Cropping and Straightening
>
> With one photo open, press "Crop" or C. Choose landscape or portrait and a shape, then drag and zoom the photo behind the frame. The slider, or the left and right arrow keys, tilts the photo by 0.1 degrees, and by 1 degree with Shift. Enter saves, R resets and Escape cancels.
>
> - Without a tilt, the crop is an edit in Immich. The original file is unchanged, and you can change or remove the crop here or in Immich.
> - With a tilt, the page uploads a new photo named after the original, such as IMG_0001-cropped.jpg. It has the original's date, place, camera, description, rating, tags, pick, favourite and albums.
> - The original then goes to Immich's archive, out of its albums and without its favourite, pick or cull.
> - A live photo always becomes a new photo, without its motion.
> - A shared album you may only view keeps the original, and the new photo does not join it.
> - Undo takes a crop back. A new photo goes to Immich's trash, and the original returns to where it was.
> - Faces you tagged by hand have to be tagged again on a new photo.

docs/user/9-troubleshooting.md, after A Photo That Does Not Load:

> ## A Photo That Cannot Be Levelled
>
> Levelling a HEIC or raw photo needs Immich's own full-size picture of it. If the page says there is none, switch on "Enable full-size image generation" in Immich, under Administration, Settings, Image Settings. Then open the photo there and choose "Refresh thumbnails".
