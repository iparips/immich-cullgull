---
created: 2026-12-28
updated: 2026-12-28
---

# Tests Of The Draft

## CropDraft

Test file: src/page/hooks/crop/tests/crop-draft.test.ts (new)

### open, reset and isChanged

```text
opens with the whole photo, or with the crop it has
is unchanged at first, after a reset, and when moved and moved back
is changed by a tilt alone
```

### setTilt and setFrame

```text
setTilt
  holds the tilt within 45 degrees, and rounds it to a tenth
  zooms in as it tilts, and back out as it is tilted back
setFrame
  keeps every corner inside the photo
```

### chooseShape, chooseOrientation and shape

```text
chooseShape
  keeps the orientation, and fills the photo
chooseOrientation
  turns the shape chosen
shape
  is null for a crop made in Immich with another shape
```

### zoomBy, smallestWidth and makesNewPhoto

```text
zoomBy
  stops at the whole photo, and at 100 pixels
  stops at the photo's own size where that is under 100 pixels
makesNewPhoto
  is true with a tilt, and for a live photo
```

## CropPlacement

Test file: src/page/hooks/crop/tests/crop-placement.test.ts (new)

### getCrop, getZoom, getZoomRange and getTransform

```text
a centred frame
  is at no offset, with the photo as large as the frame needs
a frame off the centre of a tilted photo
  is offset along the tilt
a photo on its side
  is zoomed by its own width, not the turned one's
getZoomRange
  lets the frame shrink to the smallest width, and grow to the largest that fits at this tilt
getTransform
  has the turn, the tilt and the flip
```

### drag and zoom

```text
drag
  gives back the frame whose crop was passed in, at a tilt and a turn
zoom
  keeps the crop, whichever of the two the library reports first
```
