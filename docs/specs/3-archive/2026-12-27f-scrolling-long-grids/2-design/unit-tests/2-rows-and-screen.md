---
created: 2026-12-28
updated: 2026-12-28
---

# Row And Screen Tests

## GridRows

### getCellTop, findRowStart, equals

Test file: grid-rows.test.ts (new)

```text
getCellTop: whole rows before the photo x 314
findRowStart: the row at the height, kept between the first and the last, x columnCount
```

```text
getCellTop
  is the same for every photo in a row, and 314 more in the next
findRowStart
  finds the first photo of the row at that height
  finds the first photo above the grid, and the last row's first below it
  finds 0 when there are no photos
equals
  is false for another number of photos, or of columns
```

## DrawnPhotos

### build, heightAbove, heightBelow, equals

Test file: drawn-photos.test.ts (new)

```text
build: from the row 700px above the screen to the end of the row 700px below it
heightAbove: GridRows.getCellTop of start
heightBelow: GridRows.getCellTop of the last photo, less that of the last one drawn
```

```text
screen in the middle
  draws whole rows from 700px above it to 700px below
  leaves the height of the other rows above and below
screen at the end, whose last row is part full
  draws to the last photo, with no height below
no photos
  draws none, with no height below
equals
  is false for another start, another end, or other rows
```

## GridScreen

### measure, findDrawn, findFirstShown, getOffset, isWhollyShown, getScrollTo

Test file: grid-screen.test.ts (new). It builds a GridScreen by GridScreen.measure on a list after a toolbar, whose getBoundingClientRect the test sets.

```text
getScrollTo: negative when the cell starts less than 8px below the toolbar
             positive when it ends less than 16px above the window's end, never past the toolbar
             otherwise 0
```

```text
measure
  counts the columns the browser fitted, in a grid with no cells
findFirstShown
  skips a row that the toolbar covers
isWhollyShown
  is false under the toolbar, and past the window's end
getScrollTo
  is 0 for a cell in view
  scrolls up to 8px below the toolbar
  scrolls down to 16px above the window's end
  puts a cell taller than the window just below the toolbar
```

GridScreen.findDrawn and GridScreen.getOffset have no branch, and the GridScroller tests reach both.
