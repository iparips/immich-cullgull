---
created: 2026-12-28
updated: 2026-12-28
---

# Build Test Coverage: Thumbnail Size

Coverage is strong: every new branch has a test that fails when it breaks. This describes the tree after the review's fixes.

[y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Grid["AlbumGrid [Page]<br/>Responsibility: hold the size for the photos and the console"]
    Hook["useThumbnailSize [Page, new]<br/>Responsibility: start at the stored size, and store each change"]
    Store["ThumbnailSizeRepository [Page, new]<br/>Responsibility: keep one size in the browser"]
    Size["ThumbnailSize [Page, new]<br/>Responsibility: give the heights, the width and the picture to load"]
    Console["GridConsole, ViewSection [Page]<br/>Responsibility: pass the size to the slider"]
    Slider["SizeSlider [Page, new]<br/>Responsibility: change the size, and give the keyboard back"]
    Cells["PhotoCells, AlbumCell [Page]<br/>Responsibility: write the sizes on the list, and pass on the picture"]
    Image["CellImage [Page, new]<br/>Responsibility: show the preview over the thumbnail"]
    Scroller["GridScroller.settle [Page]<br/>Responsibility: keep the place as cells change height"]
    Screen["GridScreen.measure [Page]<br/>Responsibility: read the cell height off the list"]
    Rows["GridRows [Page]<br/>Responsibility: place rows by the cell height"]

    Grid --> Hook
    Grid --> Console
    Grid --> Cells
    Hook --> Store
    Store --> Size
    Console --> Slider
    Slider --> Size
    Cells --> Size
    Cells --> Image
    Cells -->|through useDrawnPhotos| Scroller
    Scroller --> Screen
    Screen --> Rows
    Rows --> Size
```

Arrows: uses-relationship (client to supplier).

## ThumbnailSize, ThumbnailSizeRepository And useThumbnailSize

### parse, cellHeight, columnWidth, getImageSize, read, save and changeSize

```text
[y] a height on the slider -> that size
[y] nothing, no number, too small, too large, between steps -> SMALLEST
[y] the cell height and column width, at both ends
[y] at the smallest -> thumbnail
[y] above it, and the box passes 250 screen pixels -> preview, else thumbnail
[y] the size last saved
[y] the browser refuses to read -> SMALLEST
[y] the browser refuses to write -> nothing thrown
[y] a change gives the new size, and stores it
```

- thumbnail-size.test.ts, thumbnail-size-repository.test.ts and use-thumbnail-size.test.ts

Gaps: none.

## SizeSlider And CellImage

```text
[y] the range, the step and the size shown
[y] a move passes on the new size
[y] the pointer goes up anywhere -> blur
[n] the listener for it goes after one use
[y] an arrow key stays, and any other key passes on
[y] thumbnail -> no preview
[y] preview -> hidden until it loads, then shown
[y] the preview stops loading when it goes, and cannot be dragged
[n] the preview loads at low priority
```

- size-slider.test.tsx and cell-image.test.tsx

Gaps: a listener left behind would only blur the slider again on a later press, which moves the focus anyway. The priority is a hint to the browser, with no branch behind it.

## GridRows, GridScreen And GridScroller

### equals, getCellTop, findRowStart, measure, isWhollyShown, isPartlyShownAfter, getScrollTo and settle

```text
[y] another cell height -> not equal
[y] rows placed and found by the taller cells
[y] the cell height read off the list
[y] cut off, partly shown and scrolled to, by the taller cell
[y] not moved, and the same cell height -> no scroll
[y] held photo partly above the window -> its offset scales with the cell
[y] held photo wholly below the top -> its offset stays
[y] focused photo grows past the window -> scrolls until it shows
```

- grid-rows.test.ts, grid-screen.test.ts, grid-scroller.test.ts and grid-thumbnail-size.test.tsx

Gaps: none.

## AlbumGrid, PhotoCells And ViewSection

```text
[y] opens at the stored size
[y] the slider changes the heights, the width, the photos drawn and the pictures
[y] the screen's pixel density reaches the choice of picture
[y] the slider's block comes last in the View section
```

- grid-thumbnail-size.test.tsx and view-section.test.tsx

Gaps: how many columns fit is layout, which happy-dom does not do. Headless Chrome fitted five at the smallest and one at the largest.
