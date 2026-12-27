---
created: 2026-12-28
updated: 2026-12-28
---

# Long Grid Design

Every class in these design files belongs to this repo, immich-keepers, unless another system is named. Marked (new) means this change adds it. Line numbers are those of commit 959e906.

## Goal

The album grid draws only the rows near the screen, so that it stays quick with tens of thousands of photos. The [requirements](../1-requirements/1-requirements.md) hold the scope.

### The Other Design Files

- [3-interfaces.md](3-interfaces.md) - every new type
- [4-changed-files.md](4-changed-files.md) - every changed type, and the CSS
- [5-tasks.md](5-tasks.md) - the build order, and the speeds to match
- [unit-tests](unit-tests/1-index.md) - the test plan
- [6-decisions.md](6-decisions.md) - no open decision, and the assumptions

## Behaviour Change

| Concern                        | Today                                    | New                                                   |
|--------------------------------|------------------------------------------|-------------------------------------------------------|
| Photos drawn                   | The first 500, then all, 500 at a time   | The rows on screen, and those within 700px of it      |
| Length of the page             | Grows as photos are drawn                | True from the first draw                              |
| Cell height                    | The tallest cell of its row              | 304px                                                 |
| Long file name, or album names | Wraps                                    | One line, whole on hover                              |
| Scrolling to a photo not drawn | Draws every photo above it first         | Scrolls by arithmetic, then draws                     |
| Focused photo and the toolbar  | A toolbar of two lines covers 24px of it | Clear of the toolbar, whatever its height             |
| Keeping the place on a change  | The browser's scroll anchoring           | GridScroller (new), since the anchor may not be drawn |

## How It Works

### Where The Sizes Come From

The height is a constant, GridRows.CELL_HEIGHT (new), so no cell is ever measured. PhotoCells sets it on the list as grid-auto-rows, beside the row gap. It fits three lines of labels, the most a photo has in the narrowest cell, 190px wide.

The number in a row comes from the browser: the computed grid-template-columns lists the width of every column, whether or not a cell fills it, and GridScreen.measure (new) counts them.

The arrow keys still count the cells of the first drawn row, in countColumns of use-photo-list.ts. That row is always full, unless it is the only one. So usePhotoList and the compare view do not change.

### How The Grid Keeps Its Height

PhotoCells sets two CSS properties, --height-above and --height-below, to the height of the rows not drawn. The stylesheet adds them to the list's padding. The cells drawn then sit where they would among all the others, and the scrollbar shows the true length.

### How The Grid Reaches A Photo

useDrawnPhotos (new) runs after every render, and on every scroll and resize of the window. It hands each to one of two methods of GridScroller (new):

- GridScroller.follow, on a scroll: moves nothing, and draws the rows now near the screen.
- GridScroller.settle, on a render or resize: scrolls first, then does the same.

| Change                              | What GridScroller.settle does                    |
|-------------------------------------|--------------------------------------------------|
| A new focus, by key or click        | Shows the focused photo, scrolling the least     |
| Going back, or a new year or order  | The same, since PhotoCells is made anew          |
| Window size, list or toolbar height | Puts the held photo back at its height on screen |

The held photo is the focused one if all of it was on screen, or else the first photo of the top row. If it has left the list, the page stays where it is.

A held photo that is focused is then scrolled into view by GridScreen.getScrollTo (new), if its height on screen or the window's height has changed. This applies at the top of the page too.

### Traps The Throwaway Build Found

- The page only scrolls as far as it reaches. When the number of photos or columns changes, useDrawnPhotos draws the new height first and settles in the next pass, both before the browser paints.
- At the very top of the page, a held photo is not put back at its height, or a toolbar that grows would scroll the header away.
- React draws after a scroll too late for the same frame, and a fast drag then shows gaps. The listeners for scroll and resize therefore set the state inside flushSync, from react-dom.

### A Hook, Not A Library

A library such as TanStack Virtual would replace GridRows and DrawnPhotos, about 60 lines. It leaves the number in a row, the held photo and the toolbar to the page, which is most of the work. So the page keeps react and react-dom as its only dependencies.

## Drawing On A Scroll And On A Key

```mermaid
sequenceDiagram
    actor User
    participant Cells as PhotoCells [Culling Page]
    participant Growing as useGrowingCount [Culling Page]
    participant Drawn as useDrawnPhotos [Culling Page, new]
    participant Scroller as GridScroller [Culling Page, new]
    participant Screen as GridScreen [Culling Page, new]

    alt "today"
        Cells->>Growing: useGrowingCount
        Growing-->>Cells: 500 more, until all are drawn
        Note over Cells: the focused cell scrolls itself into view
    else "proposed"
        rect rgba(46, 160, 67, 0.35)
            alt "the user scrolls"
                User->>Drawn: scroll
                Drawn->>Scroller: follow
            else "a render or a resize"
                Cells->>Drawn: useDrawnPhotos
                Drawn->>Scroller: settle
                Note over Scroller: scrolls to the focused or held photo
            end
            Scroller->>Screen: measure
            Screen-->>Scroller: DrawnPhotos
            Scroller-->>Drawn: DrawnPhotos
            Note over Drawn: draws again only if the rows differ
            Drawn-->>Cells: DrawnPhotos
        end
    end
```

Green: calls the change adds.

## References

- src/page/views/grid/photo-cells.tsx:21-54 - PhotoCells, which chooses what is drawn
- src/page/views/grid/album-grid.tsx:31-41 - renders PhotoCells, with its key
- src/page/views/grid/album-cell.tsx:34 and :55-57 - the scroll into view, and the file name
- src/page/views/other-albums.tsx:5 and src/page/views/side-by-side/photo-tile.tsx:60 - the album names
- src/page/hooks/grid/use-album-grid.ts:29-37 - what useAlbumGrid returns
- src/page/hooks/use-photo-list.ts:60-64 - countColumns, unchanged
- src/page/hooks/grid/use-growing-count.ts and src/page/hooks/use-scroll-into-view.ts - deleted
- src/page/styles.css:142-156 and :243-255 - the grid, the cell and the names
