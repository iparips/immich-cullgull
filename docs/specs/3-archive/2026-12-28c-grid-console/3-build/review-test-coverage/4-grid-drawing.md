---
created: 2026-12-28
updated: 2026-12-28
---

# Rows, Months, Scrolling And The Grid's Place

## GridListing.build

```text
build(photos, isByMonth)
  [y] not by month -> no months
  by month, for each photo
    [y] the first, or in another month or year than the one before -> starts a month
    [y] the same month -> none
```

- grid-listing.test.ts: four cases, the same month in two years side by side among them

Gaps: none.

## GridRows

### getCellTop, getRowTop And getHeadingHeight

```text
  [y] no months -> no heading
  [y] first row of a month -> below its heading
  [y] a later row -> no heading above it
```

- grid-rows.test.ts: one case for each branch, and one that counts the headings and short rows above a cell

Gaps: none.

### findRowStart, findRowEnd And findInNextRow

```text
findRowStart(top)
  [y] above the grid, below it, on a heading, or beside a short row -> the nearest row
findRowEnd(index)
  [y] a full row -> after its columns
  [y] a short row -> at the month's end
findInNextRow(index, direction)
  [y] no row there -> the same photo
  [y] a shorter row -> its last photo
  [y] another month, or the same one -> the same column
```

- grid-rows.test.ts: a case for each, going up and going down

Gaps: none.

## GridScreen

```text
isPartlyShownAfter(distance, index)
  [y] the last pixel at either edge -> true
  [y] past either edge -> false
getScrollTo(offset, headingHeight)
  [y] in view -> 0
  [y] above, with and without a heading -> leaves 8px
  [y] below -> leaves 16px
  [y] taller than the window -> its top
```

- grid-screen.test.ts: a case for each branch
- grid-screen.test.ts: counts a photo at the window's very top as wholly shown, whatever stands before the list. The review added this one

Gaps: none.

## GridScroller.settle

```text
settle(list, listing, focusedId)
  a place to return to, once
    [y] no photo of it is listed, or none were compared -> no further scroll
    [y] a compared photo partly shows -> the held row at its height
    [y] none shows -> on to the first compared
  [y] a new focus -> scrolls to it, with its heading in a month's first row
  [y] the same focus -> holds the photo at its height
```

- grid-scroller.test.ts: 22 cases, seven of them on returning to a place

Gaps: none.

## GridPlace

```text
findHeld(photoIds), findCompared(photoIds)
  [y] still listed -> the photo itself
  [y] gone -> the next still listed, else the last before it
  [y] never listed, or none left -> left out
findFocus(photoIds)
  [y] photos were compared -> the first one's place
  [y] none were -> the photo that had the focus
  [n] nothing had the focus -> null
```

- grid-place.test.ts: ten cases

Gaps
- GridPlace.findFocus is not tested with no focus, which needs an empty grid.

## useDrawnPhotos

```text
  [y] other rows, such as after a resize or with months on -> draws before it scrolls
  [y] the same rows -> settles after a render, and follows a scroll
  [y] a place to return to -> used by the first render alone
  [n] no list on the page -> nothing
```

- use-drawn-photos.test.ts: nine cases

Gaps
- The missing list cannot happen, since PhotoCells always draws it.
