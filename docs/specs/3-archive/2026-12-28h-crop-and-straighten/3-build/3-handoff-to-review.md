---
created: 2026-12-28
updated: 2026-12-28
---

# Handoff to Review

Built 2026-12-28 on base commit 0dbbb16, after a rebase from dd7a95b. The gate `bun run build` passed.

Departures, each already corrected in the design's files unless said:

- The six classes that replace a photo are in src/server/crops/replacing, since src/server/crops would pass ten files.
- CropLogger.log writes the crop lines in place of AnswerLogger.log, which was past the complexity limit. The Logger type moved to src/server/logger.ts, or the two files would import each other.
- CropSwapper shows what a crop left behind, since SessionCropper would pass 120 lines with it.
- CropPlacement.zoom takes the library's crop too. The library reports the crop first at the old zoom, where the photo's edge would stop it.
- CropStage makes react-easy-crop afresh for each size of the frame. The library misses a size that comes with a new zoom.
- ImmichError.throwExplained is AlbumWriter's own method moved, so that every class can name a missing permission.
- src/main.ts has no buildCropServices, since the file was at 120 lines. buildRoutes passes one shared object on.
- PhotoLeveller turns a flip without any tilt or turn into an upside-down flip and half a turn. sharp cuts before it flips when nothing rotates, so the other side of the photo was cut out. The design's file does not say so.
- CellImage makes its preview afresh for each picture version, so that the grid shows a thumbnail until the cropped preview has loaded. The design does not name this file.
- The warning's line keeps its place when empty. In the browser, the first tilt pushed the photo down.

Checked in Chrome with a fake server and drawn photos: dragging, zooming at the pointer, tilting by slider and keys, the finer grid, saving with and without a tilt, a live photo, and Undo of a new photo. No real Immich has been asked to save a crop.

Findings cleared:

- max-lines, src/main.ts: moved the marks' wiring to MarkRepositoryFactory, and shared one object in buildRoutes
- max-lines-per-function, MarkChangesFactory.build (src/page/session/mark-changes-factory.ts): split out MarkChangesFactory.buildUndoer
- max-lines-per-function, useCropStage (src/page/hooks/crop/use-crop-stage.ts): moved the placing to CropPlacement.place, and the gestures to useCropGestures
- max-lines-per-function, CropActions.buildShortcuts (src/page/hooks/crop/crop-actions.ts): split out CropActions.buildTiltShortcuts
- max-lines-per-function, ShownView (src/page/views/album-screen.tsx): read the notice where it is used
- complexity, AnswerLogger.log (src/server/answer-logger.ts): split out CropLogger
- complexity, CropToolbar (src/page/views/crop/crop-toolbar.tsx): split out describeNewPhoto
- max-depth, SessionCropper.undo (src/page/session/crops/session-cropper.ts): split out SessionCropper.takeBack
- max-depth, OriginalRetirer.archive and OriginalRetirer.isBackIn (src/server/crops/replacing/original-retirer.ts): replaced try and catch with handlers on the promise
- unused type export, CropServices (src/wiring/index.ts): no longer exported there
- untested function, NewPhotoRepository.trash (src/server/crops/replacing/new-photo-repository.ts): added its test
