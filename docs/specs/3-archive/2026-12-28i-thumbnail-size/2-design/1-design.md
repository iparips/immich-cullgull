---
created: 2026-12-28
updated: 2026-12-28
---

# Design: Enlarge the Grid's Thumbnails

Every class in these design files is page code of this repo, immich-keepers. Marked (new) means this change adds it. Line numbers are those of commit dd7a95b.

## Table of Contents

1. [Goal](#goal)
2. [Behaviour Change](#behaviour-change)
3. [Behaviour Sequence](#behaviour-sequence)
4. [Wireframes](#wireframes)
5. [Logging](#logging)
6. [Build Order](#build-order)
7. [References](#references)

## Goal

A slider sets the size of the album grid's cells, for every album. Larger photos load Immich's preview over the thumbnail, so that they stay sharp.

- [2-interfaces.md](2-interfaces.md) - the new and changed types
- [3-styles-and-user-guide.md](3-styles-and-user-guide.md) - the styles and the user guide text
- [5-how-it-works.md](5-how-it-works.md) - measuring the cells, keeping the place, and choosing the picture
- [unit-tests](unit-tests/1-index.md) - the test plan

## Behaviour Change

| Concern             | Today                               | New                                                          |
|---------------------|-------------------------------------|--------------------------------------------------------------|
| Photo box height    | 160 px                              | 160 to 480 px, in steps of 16                                |
| Narrowest column    | 190 px                              | 190 to 570 px, in proportion                                 |
| Cell height         | 304 px, a constant                  | The box height plus 144 px for the labels                    |
| Picture loaded      | Thumbnail                           | Thumbnail, with the preview over it when needed              |
| Browser storage     | Groups, by album                    | Also immich-keepers.thumbnail-size, holding the box height   |
| Drawn rows          | Worked out from the constant height | Worked out from the height measured on the list              |

## Behaviour Sequence

```mermaid
sequenceDiagram
    actor User
    participant Slider as SizeSlider [Page, new]
    participant Hook as useThumbnailSize [Page, new]
    participant Store as ThumbnailSizeRepository [Page, new]
    participant Cells as PhotoCells [Page]
    participant Drawn as useDrawnPhotos [Page]
    participant Screen as GridScreen [Page]
    participant Scroller as GridScroller [Page]

    alt Today
        Cells->>Drawn: useDrawnPhotos
        Drawn->>Screen: measure
        Note over Screen: Reads the columns. The cell height is a constant.
        Screen-->>Drawn: GridScreen
    else Proposed
        rect rgba(46, 160, 67, 0.35)
            User->>Slider: drag
            Slider->>Hook: changeSize
            Hook->>Store: save
            Hook-->>Cells: ThumbnailSize
        end
        Note over Cells: Writes the new sizes as custom properties of the list
        Cells->>Drawn: useDrawnPhotos
        Drawn->>Screen: measure
        Note over Screen: Reads the columns and the cell height off the list
        Screen-->>Drawn: GridScreen
        Note over Drawn: The rows differ, so it draws them before it scrolls
        Drawn->>Scroller: settle
        Note over Scroller: Holds the focused photo, or keeps the first in sight
        alt The browser refuses to store the size
            Note over Store: Ignored. The size lasts until the grid closes.
        end
    end
```

Arrows: uses-relationship (client to supplier). Green: calls the change adds.

## Wireframes

[The album grid](wireframes/1-index.md), with the slider half-way.

## Logging

None. The page logs nothing, and the one failure, a refused save, costs only the remembered size.

## Build Order

Each commit passes `bun run verify`.

1. ThumbnailSize (new), with SMALLEST and cellHeight alone. GridRows and GridScreen take the cell height from the list, GridScroller keeps a shrinking photo in sight, and PhotoCells writes it from ThumbnailSize.SMALLEST. Nothing looks different.
2. The rest of ThumbnailSize but getImageSize, then ThumbnailSizeRepository, useThumbnailSize and SizeSlider (all new), and the styles but .cell-image, with both user guide passages.
3. ThumbnailSize.getImageSize and CellImage (both new), with the styles of .cell-image.

## References

- [Requirements](../1-requirements/1-requirements.md)
- src/page/hooks/grid/drawing/grid-rows.ts:13 and :16 - the constants that go, used at :32, :49 and :80, with equals at :67
- src/page/hooks/grid/drawing/grid-screen.ts:17 - measure, with the constant used at :43, :49 and :58
- src/page/hooks/grid/drawing/grid-scroller.ts:78 - getScrollToHeld, with what it remembers set in follow at :27
- src/page/views/grid/photo-cells.tsx:21 - getListStyle, with AlbumCell drawn at :64
- src/page/views/grid/album-cell.tsx:43 - the picture CellImage replaces
- src/page/views/grid/album-grid.tsx:24 - where useThumbnailSize joins useAlbumGrid
- src/page/views/grid/console/view-section.tsx:43 - the block the slider follows
- src/page/styles.css:252, :291 and :743 - the grid, the picture and the faded cull
- src/testUtils/fake-layout.ts - stubGridLayout, which gains the cell height
