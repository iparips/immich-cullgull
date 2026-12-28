---
created: 2026-12-28
updated: 2026-12-28
---

# Unit Tests: Changed Code

## GridRows

In the existing grid-rows.test.ts.

### getCellTop and findRowStart

```text
with taller cells
  puts the next row one cell and gap further down
  finds the row at a height by the taller cells
```

### equals

```text
is false for another cell height
```

## GridScreen

In the existing grid-screen.test.ts, on a list whose own style sets --cell-height to 624px.

### measure

```text
reads the cell height off the list
```

### isWhollyShown, isPartlyShownAfter and getScrollTo

```text
with taller cells
  says a photo is cut off where a shorter one would fit
  says a photo is partly shown where a shorter one would have gone
  scrolls down until the end of the taller cell shows
```

## GridScroller

In the existing grid-scroller.test.ts, with the list's own --cell-height changed between a scroll and a settle.

### settle

```text
heldOffset < 0 ? heldOffset * newCellHeight / oldCellHeight : heldOffset
```

```text
cells that shrink, with the focused photo out of sight
  keeps the first photo in sight partly shown, by the same share of its cell
  does so in the first row too, whose top has not moved
cells that grow, with the focused photo wholly in view
  keeps the focused photo wholly in view
```

## ViewSection

In the existing view-section.test.tsx. The list of blocks in the first test gains "Size", last.

## AlbumGrid and PhotoCells

In a new file, src/page/views/grid/tests/grid-thumbnail-size.test.tsx, with stubGridLayout and 1000 photos. grid-drawing.test.tsx is already long.

```text
opens at the size stored, in the heights and width it gives the list
the slider moved to the largest
  gives the list the new heights and column width
  draws fewer photos
  keeps the focused photo at its height in the window
  loads previews
```

AlbumCell, GridConsole and getListStyle only pass values on, and these tests reach all three. The columns stay as stubbed, since happy-dom does no layout. That fewer fit is a check by hand.
