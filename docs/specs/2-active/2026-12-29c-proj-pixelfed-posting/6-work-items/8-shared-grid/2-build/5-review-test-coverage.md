---
created: 2027-01-01
updated: 2027-01-01
---

# Build Test Coverage: Shared Grid

Every changed branch has a test that fails when it breaks. This describes the tree after the review's fixes.

[y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class. Tests in grid/tests and tests are in src/culling/page/views. Files that only moved are left out.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    AlbumScreen["AlbumScreen [Culling]<br/>Responsibility: holds the menu of an opened photo"]
    AlbumGrid["AlbumGrid [Culling]<br/>Responsibility: joins the grid, its console and its menu"]
    UseAlbumGrid["useAlbumGrid [Culling]<br/>Responsibility: says what keys and clicks do when culling"]
    PhotoCells["PhotoCells.renderCell [Culling]<br/>Responsibility: finds each photo's marks and group"]
    AlbumCell["AlbumCell.getClassNames [Culling]<br/>Responsibility: draws marks and labels"]
    AlbumMenu["AlbumMenu [Culling]<br/>Responsibility: offers albums"]
    UsePhotoGrid["usePhotoGrid [Shared, new]<br/>Responsibility: keeps the focus and the selection"]
    Selection["usePhotoSelection [Shared]<br/>Responsibility: keeps the photos selected"]
    PhotoGrid["PhotoGrid [Shared, new]<br/>Responsibility: draws the rows near the window"]
    Rows["GridRows constructor [Shared]<br/>Responsibility: places each row"]
    Size["ThumbnailSize.getCellHeight [Shared]<br/>Responsibility: gives a cell its height"]
    PhotoCell["PhotoCell [Shared, new]<br/>Responsibility: draws a picture, and its outlines"]
    CellImage["CellImage [Shared]<br/>Responsibility: shows the preview over the thumbnail"]
    PhotoMenu["PhotoMenu [Shared, new]<br/>Responsibility: opens at the pointer, and closes"]
    UsePhotoMenu["usePhotoMenu [Shared]<br/>Responsibility: finds the photos a right-click is for"]

    AlbumScreen --> AlbumGrid & AlbumMenu & UsePhotoMenu
    AlbumGrid --> UseAlbumGrid & PhotoCells & AlbumMenu & UsePhotoMenu
    UseAlbumGrid --> UsePhotoGrid
    UsePhotoGrid --> Selection & Rows
    PhotoCells --> PhotoGrid & AlbumCell
    PhotoGrid --> Size & Rows
    AlbumCell --> PhotoCell
    PhotoCell --> CellImage
    AlbumMenu --> PhotoMenu
```

Arrows: uses-relationship (client to supplier).

## The Grid

### usePhotoGrid and useAlbumGrid

```text
[y] the focus starts at initialId, and goes to startId when that changes
[y] Shift and the arrows move the end of the range
[y] returnPlace is the one given, then null once the grid has shown
```

- album-grid, grid-drawing and grid-shift-arrows in grid/tests, and tests/closing-a-group

Gaps: none.

### PhotoGrid, GridRows constructor and ThumbnailSize.getCellHeight

```text
[y] a heading before the first photo of each month
[y] each cell is as high as its picture and labelsHeight
[y] a grid not yet measured has cells 304 high
```

- grid-months, grid-drawing and grid-thumbnail-size in grid/tests
- grid-rows, drawn-photos and thumbnail-size in src/shared/photo-grid

Gaps: none.

## The Cell And The Selection

### PhotoCells, AlbumCell, PhotoCell and CellImage

```text
[y] aria-current and aria-selected follow the focus and the selection
[y] in a group: its colour, and in-group when it is the current one
[y] culled: the class culled
[y] the focus moves: only two cells are redrawn
[y] previews asked for: the preview's address, over the thumbnail
```

- album-cell, album-grid and grid-thumbnail-size in grid/tests, and cell-image in src/shared/photo-grid

Gaps: none. The review added album-cell, for the class culled and for redrawing.

### usePhotoSelection

```text
[y] no replacedPhotos: each ID as it is
[y] replacedPhotos: the photo that took the selected one's place
```

- use-photo-selection in src/shared/photo-grid, and tests/cropping-a-photo

Gaps: none.

## The Menu

### PhotoMenu, AlbumMenu and usePhotoMenu

```text
[y] a press outside closes it, and one inside does not
[y] the dialog's own close event closes it
[y] a right-click on a photo opens it, in place of the browser's menu
[y] a right-click between photos does nothing
```

- album-menu in grid/album-menu/tests, grid/tests/photo-menu, and tests/menu-of-an-opened-photo

Gaps: none.
