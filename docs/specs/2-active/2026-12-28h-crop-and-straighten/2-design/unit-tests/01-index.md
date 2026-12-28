---
created: 2026-12-28
updated: 2026-12-28
---

# Unit Tests

A heading per production method, with the file its tests land in, the logic and the cases. Marked (new) is a file this change adds. ESLint allows 120 lines of code a function and 240 a test file, so new test files sit beside the full ones.

- [02-the-frame.md](02-the-frame.md) - turns, and the rule against blank corners
- [03-shapes-and-swapping.md](03-shapes-and-swapping.md) - the set shapes, and swapping a photo in the album
- [04-reading-in-immich.md](04-reading-in-immich.md) - Immich's reasons, full-size pictures and details
- [05-changing-in-immich.md](05-changing-in-immich.md) - edits, uploads, archiving and albums
- [06-levelling.md](06-levelling.md) - the levelled file
- [07-saving-an-edit.md](07-saving-an-edit.md) - the crop service and the redraw
- [08-routes-and-log.md](08-routes-and-log.md) - the routes, the log, the wiring and the page's requests
- [09-making-the-new-photo.md](09-making-the-new-photo.md) - the file, the upload and the copied details
- [10-replacing-the-original.md](10-replacing-the-original.md) - archiving the original, each failure, and Undo
- [11-saving-from-the-page.md](11-saving-from-the-page.md) - the open album after a save and after Undo
- [12-undo-and-the-address.md](12-undo-and-the-address.md) - the history, and the address of a replaced photo
- [13-the-draft.md](13-the-draft.md) - the frame asked for, and the library's numbers
- [14-the-tool.md](14-the-tool.md) - the tool's keys and views

## Helpers

- src/testUtils/a-photo.ts gives pictureVersion as null. src/testUtils/a-page-api.ts spies on PageApi.readCropStart, PageApi.saveCrop and PageApi.undoCrop. src/testUtils/a-cull-session.ts gains replacedPhotos and saveCrop.
- src/testUtils/crops.ts (new) builds a CropStart, a CropOutcome and an AssetDetails, each from the fields a test gives.
- src/server/crops/tests/fakes.ts (new) builds the Immich services with aFakeSender's approach: real objects whose methods are spied on, so no request leaves a test.
- Tests that wait use vi.useFakeTimers and vi.advanceTimersByTimeAsync.
- Tests of views mock react-easy-crop with vi.mock, as a component that records its props. A trial in happy-dom 21.0.4 and vitest 4.1.12 did this, and moved a range input with fireEvent.change.
- Tests in src/levelling run sharp itself, in the node environment, on pictures they make. This worked in the same trial.
