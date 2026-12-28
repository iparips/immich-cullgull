---
created: 2026-12-28
updated: 2026-12-28
---

# Levelling Tests

All in the node environment.

## TiltedCanvas.getArea

Test file: src/levelling/tests/tilted-canvas.test.ts (new)

```text
as interfaces/06-levelling.md says
```

```text
no tilt
  gives the frame less one pixel on each side
a frame off the centre of a tilted photo
  is off the centre of the canvas by the same offset, turned
a frame of three pixels
  is at least one pixel wide and high
```

## PhotoLeveller.level

Test file: src/levelling/tests/photo-leveller.test.ts (new). Pictures are 400 by 300 pixels, made with sharp. Colours are compared to within 12 of 255, since JPEG changes them.

```text
as interfaces/06-levelling.md says
```

```text
a green picture, at tilts of 0.1, 2, 30 and 45 degrees either way with the largest frame
  is green to its edges
a picture whose corners have four colours, flipped and turned by 90
  shows the corner that the flip and turn put in the frame
a picture of half the size Immich gives
  is cut at half the frame's size
a file that says it lies on its side
  is upright, and the result says nothing of a turn
a picture with a colour profile
  keeps the profile, and holds the XMP given
a transparent picture
  is white where it was clear
```

## DetailsXmp.build

Test file: src/levelling/tests/details-xmp.test.ts (new). It parses the text with DOMParser from happy-dom.

```text
the table in interfaces/06-levelling.md
```

```text
writes every detail under its property
a description with <, & and "
  is read back as it was
a time zone ahead of and behind UTC
  gives the local time with its offset
no time zone
  gives the local time without an offset
a detail that is missing
  leaves its property out
no tags
  leaves the list out
```

## CroppedName.build

Test file: src/levelling/tests/cropped-name.test.ts (new)

```text
IMG_0001.HEIC gives IMG_0001-cropped.jpg
IMG_0001-cropped.jpg gives IMG_0001-cropped-2.jpg
IMG_0001-cropped-2.jpg gives IMG_0001-cropped-3.jpg
a name without an ending gains one
```

## LevelledFile.make

Test file: src/levelling/tests/levelled-file.test.ts (new)

```text
the name, and PhotoLeveller.level with the XMP of the details less the omitted tags
```

```text
returns the cropped name, and a JPEG whose XMP has the tags but for those left out
gives two files of one photo different bytes
```
