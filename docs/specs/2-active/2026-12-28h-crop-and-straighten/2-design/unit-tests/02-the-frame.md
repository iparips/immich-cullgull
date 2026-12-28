---
created: 2026-12-28
updated: 2026-12-28
---

# Tests Of The Frame

## PhotoTurn

Test file: src/cropping/tests/photo-turn.test.ts (new)

### build

```text
each edit in turn: a rotate adds its angle, a flip up and down is a flip across and half a turn
a flip after a turn reverses the turn
```

```text
no edits, or a crop alone
  gives no flip and no turn
a turn after a flip, and a flip after a turn
  gives the flip first, with the turn that shows the same picture
a flip up and down
  gives a flip across and 180 degrees
```

### turnSize, turnArea and unturnArea

```text
turnSize: width and height swapped at 90 and 270
turnArea: flip across the width, then turn. unturnArea: the opposite
```

```text
turnSize
  swaps the sides for a quarter turn, and not for half a turn
turnArea
  moves an area in the top left corner to where the flip and the turn put it
unturnArea
  gives back the area for each of the four turns, flipped or not
```

## CropFrame

Test file: src/cropping/tests/crop-frame.test.ts (new). CropFrame.from, CropFrame.moveTo, CropFrame.setTilt and CropFrame.setWidth hold no branch, and the cases below use them.

### fitInside

```text
the formula in 5-the-tool.md
```

```text
a frame that lies inside the photo
  is unchanged
a frame larger than the photo
  shrinks to fit, and keeps its shape
a frame over an edge
  moves in, and keeps its size
a tilt of 2, 30 and 45 degrees either way, with the frame pushed to each corner
  has all four corners inside the photo
```

### reshape, scale and fromArea

```text
reshape: as wide and as high as the photo allows for the shape. scale: every length times the factor
fromArea: the area's centre and size, with no tilt
```

```text
reshape
  fills the photo's height with a portrait shape in a landscape photo
  fills its width with a wider shape
scale
  scales the centre and the size, and leaves the tilt
fromArea
  gives a frame whose toArea is the same area
```

### toArea

```text
round the corner and the size, then hold them within the photo
```

```text
a frame with fractions
  gives whole pixels
a frame along the right edge, whose rounding would pass it
  stays within the photo
```

### isSameAs

```text
every length within half a pixel, and the tilt within 0.05
```

```text
is true for a difference in rounding
is false for a pixel, and for a tenth of a degree
```
