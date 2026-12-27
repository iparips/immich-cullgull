---
created: 2026-12-27
updated: 2026-12-28
---

# Keep a long grid fast

## Motivation

The user finds the timeline slow, and asked for something like infinite scroll. The timeline can hold a whole library. The grid shows the first 500 photos at once, then adds 500 at a time until every photo is drawn. The more it has drawn, the slower each key gets.

Measured on 2026-12-27 in headless Chrome, with tens of thousands of made-up photos and tiny thumbnails:

| Action                                | Just opened | All drawn |
|---------------------------------------|-------------|-----------|
| Move to the next photo                | 0.07 s      | 0.09 s    |
| Move down a row                       | 0.03 s      | 0.13 s    |
| Pick a photo                          | 0.05 s      | 0.34 s    |
| Draw every photo, in the background   | -           | 8.8 s     |

Reading is not the slow part. Immich returned a timeline of that size in 0.6 s, and sorting it took 12 ms.

## In Scope

Per D1 in [the decisions](2-decisions.md), the page still reads the whole list, and draws only part of it. This applies to every album.

- The grid draws the photos on screen and a little beyond, and no longer draws the rest in the background. Photos scrolled past are taken away again.
- The scrollbar shows the true length of the grid, and dragging it anywhere shows the photos there.
- Every cell has the same height, with room for all of its buttons and labels. None of those is cut.
- The file name and the album names each keep to one line, cut short when too long. Hovering over either shows it whole, as hovering over the album names does when viewing one photo.
- Picking a photo, selecting one, and moving to another each take under 0.1 s, at the end of a long grid as at its start.
- Going back to the grid from a photo far down is as quick as from the first one, and shows that photo.
- The arrow keys move through every photo, and the grid scrolls along.
- Resizing the window changes how many photos fit in a row, as now, and the photo the keyboard acts on stays in view.
- A range selected with Shift and a click includes the photos between that are not drawn.
- "Group by time", the count beside each year, the number of photos, and the buttons that delete or archive many photos at once still cover every photo they do now.

## References

### Task

- src/page/views/grid/photo-cells.tsx - open first: it chooses which photos are drawn
- src/page/hooks/grid/use-growing-count.ts - open with it: it adds the 500 at a time
- src/page/hooks/use-photo-list.ts - open when changing the arrow keys, since it counts a row's photos from the cells drawn
- src/page/hooks/use-scroll-into-view.ts - open when scrolling to a photo that is not drawn yet
- src/page/views/grid/album-cell.tsx - open when giving every cell the same height, since its labels, file name and album names all wrap
- src/page/styles.css - open with it: .grid, .cell, .marks, .file-name and .other-albums set the heights and how many photos fit in a row
