---
created: 2027-01-01
updated: 2027-01-01
---

# Unit Tests

No new test is needed. The tests beside the moved code move with it, and those of AlbumGrid (Culling) now run through the shared code. Together they still pass the coverage gate.

## Tests That Change More Than An Import

| Test, where it ends up                                              | What changes                                                                                             | Why                                                                 |
|---------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------|
| src/shared/photo-grid/selection/tests/use-photo-selection.test.ts   | The session constant goes, and session leaves the ports in three calls                                   | It held a ReplacedPhotos (Culling), which shared code cannot import |
| src/shared/photo-grid/cells/tests/cell-image.test.tsx               | Each CellImage is given getImageUrlFn, a stand-in that puts the ID and the size in the address           | The addresses were PageApi's (Culling)                              |
| src/shared/photo-grid/thumbnails/tests/thumbnail-size.test.ts       | One describe block calls getCellHeight(144) where it read cellHeight. The heights expected stay the same | The 144 pixels are for culling's labels                             |
| src/shared/photo-grid/menu/tests/photo-menu-target.test.ts          | AlbumMenuTarget becomes PhotoMenuTarget, in the file's name too                                          | The rename, in its own commit                                       |
| src/culling/page/views/grid/album-menu/tests/album-menu.test.tsx    | The same name, once                                                                                      | The rename                                                          |
| src/culling/page/views/grid/album-menu/tests/ticked-albums.test.tsx | The same name, once                                                                                      | The rename                                                          |

No assertion changes in any of them. Every other test changes in its imports alone.

## Test Code That Moves

- a-grid-listing.ts goes from src/culling/testUtils to src/shared/testUtils. Only tests of the drawing folder use it.
- stubGridLayout leaves src/culling/testUtils/fake-layout.ts for src/shared/testUtils/fake-grid-layout.ts. Ten tests import it: four that move, and six that stay in culling. stubElementSize and stubResizeObserver stay, since only culling uses them.

## PhotoGrid

Test files: grid-drawing.test.tsx, grid-months.test.tsx and grid-thumbnail-size.test.tsx in src/culling/page/views/grid/tests, through AlbumGrid.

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

## PhotoCell And CellImage

Test files: cell-image.test.tsx in src/shared/photo-grid/cells/tests, whose cases stay and prove that getImageUrlFn gives both addresses. Then album-grid.test.tsx and grid-favourites.test.tsx in src/culling/page/views/grid/tests, and every test that finds a cell by its class, its data-photo-id or its aria attributes.

```text
li with data-photo-id, aria-current = isFocused, aria-selected = isSelected
class = cell, then classNames, joined with one space
CellImage, then children
```

```text
in a group
  has the group's colour after the class cell
in no group, has the class cell alone
```

## usePhotoGrid

Test files: grid-shift-arrows.test.tsx and grid-drawing.test.tsx in src/culling/page/views/grid/tests, through AlbumGrid.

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

## usePhotoSelection

Test file: src/shared/photo-grid/selection/tests/use-photo-selection.test.ts, whose cases stay. They leave replacedPhotos out, as Ungrouped will.

With it, src/culling/page/views/tests/cropping-a-photo.test.tsx:119 keeps a photo selected through a crop and its undo. It is the one test that fails when usePhotoSelection ignores replacedPhotos.

## ThumbnailSize.getCellHeight

Test file: src/shared/photo-grid/thumbnails/tests/thumbnail-size.test.ts. It returns imageHeight + labelsHeight.

```text
with 144 of labels
  is 304 at the smallest
  is 624 at the largest
```

GridRows leans on the same numbers, in grid-rows.test.ts and drawn-photos.test.ts (drawing/tests). Both use its default height of 304, which is why that keeps its value.

## PhotoMenu

Test files: album-menu.test.tsx in src/culling/page/views/grid/album-menu/tests, and photo-menu.test.tsx in src/culling/page/views/grid/tests, through AlbumMenu.

```text
useModal opens the dialog and keeps every key from the page
a mouse press whose target is the dialog itself: onClose
the dialog's own close event: onClose
```

```text
right-clicking a photo
  opens the menu at the pointer
a press outside
  closes it, and leaves the selection and the focus as they were
```

## Changed In Culling

useAlbumGrid, PhotoCells, AlbumCell and AlbumMenu keep their behaviour and their tests, at the paths above.
