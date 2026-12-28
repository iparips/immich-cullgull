---
created: 2026-12-28
updated: 2026-12-28
---

# Tests Of Saving From The Page

## SessionCropper

Test file: src/page/session/crops/tests/session-cropper.test.ts (new) for an edit, and session-cropper-new-photo.test.ts (new) beside it for a new photo. Sessions are opened with CullSessionFactory.open, as in src/page/session/undo/tests/session-undoer.test.ts.

### save

```text
if CropBlocker has a reason: nothing
isMoving = true, no message, PageApi.saveCrop with the frame and the mark
one change: PhotoReplacement or the photo's removal, ReplacedPhotos, the CropStep
AlbumChange for each other album, the message, isMoving = false
```

```text
an edit
  shows the photo with its new size, and keeps its mark and group
  adds a crop to undo, and no message
a new photo
  takes the old one's place, with its pick, its group and its other albums
  drops a cull
  says its name, and where the original is
  adds what was left undone to the message
a new photo in the timeline
  takes the old one's place, in an album or not
the open album may only be viewed
  leaves the album without either photo, and says why
Immich refuses
  shows the reason, and changes neither the album nor the history
while it saves
  ignores a second save, and holds off other changes
a pick is being saved
  sends nothing
```

### undo

```text
PageApi.undoCrop, then PhotoReplacement with the mark of the step, ReplacedPhotos and the message
the cropped photo is not in the album, or undoing fails: AlbumReloader.reload
```

```text
an edit
  shows the photo as it was, with the mark it has now
a new photo
  shows the original in its place, with the mark and albums it had
  brings back the cull before it as the next step to undo
  names an album the original could not go back to
a photo that left an album one may only view
  comes back once the album is read again
the server refuses
  says why, reads the album again, and leaves the crop to undo
undone at the second try, with both photos in the album
  shows the original once
```

## CropBlocker.findReason

Test file: src/page/session/crops/tests/crop-blocker.test.ts (new)

```text
gives a reason while a crop is saved, marks are saved, and an album is changed
gives none otherwise
```

## CropStep.getMarkAfterUndo

Its two cases are those of SessionCropper.undo.
