---
created: 2026-12-28
updated: 2026-12-28
---

# Unit Tests: New Code

Tests for the first three go in src/page/hooks/grid/thumbnails/tests.

## ThumbnailSize

In thumbnail-size.test.ts.

### parse

```text
height = Number(text)
usable when text is not null, and height is a step from 160 to 480
return usable ? new ThumbnailSize(height) : SMALLEST
```

```text
gives the height stored
is the smallest for
  nothing stored
  text that is no number
  a height below the smallest
  a height above the largest
  a height between two steps
```

### cellHeight and columnWidth

```text
is 304 high and 190 wide at the smallest
is 624 high and 570 wide at the largest
```

### getImageSize

```text
imageHeight > 160 and imageHeight * pixelRatio > 250 ? 'preview' : 'thumbnail'
```

```text
is the thumbnail at the smallest, on a screen of any density
is the thumbnail above the smallest while it fills the box
is the preview above the smallest once it does not
```

## ThumbnailSizeRepository

In thumbnail-size-repository.test.ts.

### read

```text
gives the size last saved
is the smallest when the browser refuses to read
```

### save

```text
does not throw when the browser refuses to write
```

## useThumbnailSize

In use-thumbnail-size.test.ts.

```text
starts at the size stored
on a change
  gives the new size
  stores it
```

## SizeSlider

In src/page/views/grid/console/tests/size-slider.test.tsx, drawn alone.

```text
shows the size it is given
passes on the size it is moved to
gives up the focus when the mouse is released anywhere in the window
keeps the focus when moved with the keyboard
keeps its arrow keys from the window, and passes on other keys
```

## CellImage

In src/page/views/grid/tests/cell-image.test.tsx. The preview is found by its src, since its alt is empty.

```text
shows the thumbnail alone when asked for thumbnails
asked for previews
  shows the thumbnail, with the preview hidden, until the preview loads
  shows the preview once it has loaded
  stops loading the preview when it is taken away
  does not let the preview be dragged
```

A failed preview needs no test: no branch handles it, and it stays hidden as one still loading does. The existing test in grid-drawing.test.tsx covers the thumbnail that stops loading.
