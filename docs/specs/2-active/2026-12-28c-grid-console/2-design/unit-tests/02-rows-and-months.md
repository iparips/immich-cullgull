---
created: 2026-12-28
updated: 2026-12-28
---

# Tests For Rows And Months

All in src/page/hooks/grid/drawing/tests.

## GridListing

### build

Test file: grid-listing.test.ts (new)

```text
not by month: no months
by month: a PhotoMonth wherever a photo's local year and month differ from the photo before
```

```text
photos of March and April 2024
  has a month at each one's first photo, labelled "March 2024" and "April 2024"
newest first
  has April before March
the same month of two years
  has a month for each
not asked for months
  has the photos and no months
```

## GridRows

Test file: grid-rows.test.ts. The existing cases stay as they are, and cover a grid without months.

Fixture: 11 photos, 4 columns, months at 0 and 6. The headings are at 0 and 686, and the rows at 58, 372 and 744, 1058.

### getCellTop, getRowTop and getHeadingHeight

```text
section = the last one starting at or before the photo
cell top = section top + heading + whole rows before it * 314
row top = cell top, less the heading in a month's first row
```

```text
getCellTop
  counts the headings and the short row above it
getRowTop
  is the heading's top for a photo in a month's first row
  is the cell's top for a photo in a later row
getHeadingHeight
  is 58 in a month's first row, and 0 in a later one
  is 0 in the first row without months
```

### findRowStart and findRowEnd

```text
section = the last one whose top is at or above the height
row = held between the section's first and last
row end = the smaller of a full row and the section's end
```

```text
findRowStart
  finds the first photo of the month at a height on its heading
  finds the short row at a height just above the next heading
findRowEnd
  ends a full row after its columns
  ends a short row at the month's end
```

### findInNextRow

```text
the row below starts at findRowEnd, the row above ends before the row's start
same column, or the row's last photo when it is shorter
no such row: the photo itself
```

```text
down
  keeps the column within a month
  goes to the last photo of a shorter row
  goes to the next month's first row from a short row
  stays on a photo in the last row
up
  keeps the column within a month
  goes to the last photo of a short row at the end of the month before
  stays on a photo in the first row
```

### equals

```text
other starts of months
  is false
```

## DrawnPhotos

### build, heightAbove and heightBelow

Test file: drawn-photos.test.ts. The existing cases stay.

```text
end = GridRows.findRowEnd of the last row in reach
heightAbove = GridRows.getRowTop of the first photo drawn
```

```text
months of several rows
  leaves the space above a heading, not above its cells, when a month's first row is the first drawn
  ends with a short row at a month's end
  leaves the height of the headings below as well
```
