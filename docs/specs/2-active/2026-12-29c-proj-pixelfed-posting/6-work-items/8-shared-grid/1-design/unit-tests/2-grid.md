---
created: 2027-01-01
updated: 2027-01-01
---

# Unit Tests: The Shared Grid

Every name is Shared's. A test in grid/tests is in src/culling/page/views, and runs the shared code through AlbumGrid (Culling). Any other path is in src/shared/photo-grid.

## PhotoGrid

Test files: grid-drawing.test.tsx, grid-months.test.tsx and grid-thumbnail-size.test.tsx in grid/tests.

```text
drawn = useDrawnPhotos(listRef, listing, focusedId, returnPlace)
each photo in drawn: its month's heading when it is the first, then renderCellFn(photo, state)
cell height = thumbnailSize.getCellHeight(labelsHeight)
```

```text
more photos than fit near the window
  draws the first ones only, and gives the list the height of the rest
  gives every cell, heading and gap its height
grouped by month
  has a heading before each month's first photo
the slider moved to the largest
  gives the list the new heights and column width, and loads previews
```

## usePhotoGrid

Test files: grid-shift-arrows.test.tsx and grid-drawing.test.tsx in grid/tests.

```text
list = usePhotoList(listing.photoIds, initialId, startId, next row from GridRows)
selection = usePhotoSelection(listing.photoIds, startSelectedIds, replacedPhotos)
arrowShortcuts = list's arrows, then Shift and the arrows, which call selection.moveRangeEnd
returnPlace = the one given, and null from the second render on
```

```text
Shift and the arrows
  expands and reduces the selection by a photo, and by a row
with a place to return to
  shows the place, and leaves the focus there
  goes to the first photo of a new order
```

## GridRows constructor

Test files: drawing/tests/grid-rows.test.ts and drawn-photos.test.ts. Both lean on the default height of 304, which is why it keeps its value.

```text
cellHeight given: rows that high. Left out: 304
```

```text
no height given
  puts each row 314 below the last, with the gap
a height of 624
  is not equal to rows of the default height
```

## ThumbnailSize.getCellHeight

Test file: thumbnails/tests/thumbnail-size.test.ts.

```text
return imageHeight + labelsHeight
```

```text
with 144 of labels
  is 304 at the smallest
  is 624 at the largest
```
