---
created: 2026-12-28
updated: 2026-12-28
---

# Tests Of Saving An Edit

All in the node environment, in src/server/crops/tests unless said.

## CropSourceReader.read

Test file: crop-source-reader.test.ts (new)

```text
an unedited photo
  has no edits, and asks Immich for none
an edited photo
  has its edits, and their turn
an animation or a 360 degree photo, and one without a size
  throws a CropRefusal
```

## RedrawWaiter.run

Test file: redraw-waiter.test.ts (new)

```text
send, read the baseline, then poll for 30 seconds until the size differs from before,
or updatedAt is later than the baseline
```

```text
the size has changed in the baseline already
  is redrawn at once
the size stays, and updatedAt moves on after the baseline
  is redrawn then, and not when it moved on during the edit
neither changes
  is not redrawn, and gives the photo as last read
the change is refused
  throws, and reads nothing
```

## PhotoEditor

Test file: photo-editor.test.ts (new)

### save

```text
edits = the crop unless the frame covers the photo, then every earlier edit but a crop
failure = not redrawn ? the message : null
```

```text
a photo without edits
  sends the crop alone, and undoes it with no edits
a photo with a crop and a turn
  sends the new crop in pixels of the whole photo, then the turn
  undoes it with the edits it had
a frame that covers the photo
  sends the turn without a crop
Immich has not redrawn it in time
  returns the photo with the message as failure
```

### undo

```text
sends the earlier edits, and returns the photo once redrawn
says so when Immich has not redrawn it in time
```

## CropService

Test file: crop-service.test.ts (new)

### readStart

```text
gives the size after the turn, and no frame for a photo without a crop
gives the saved crop as a frame of the turned photo
```

### save

```text
fit the frame inside the photo
no tilt and not a live photo: PhotoEditor.save, else PhotoReplacer.save
```

```text
no tilt
  saves an edit
a tilt, and a live photo without one
  replaces the photo
a frame that reaches outside the photo
  is fitted before it is saved
```

### undo

```text
an edit goes to PhotoEditor.undo, and a replacement to PhotoReplacer.undo
```
