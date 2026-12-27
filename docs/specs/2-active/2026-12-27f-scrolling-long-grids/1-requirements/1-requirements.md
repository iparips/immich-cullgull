---
created: 2026-12-27
updated: 2026-12-27
---

# Keep a long grid fast

## Motivation

The timeline can hold a whole library, and its grid is slow. It shows the first 500 photos at once, then adds 500 at a time until every photo is drawn. The more it has drawn, the slower each key gets.

Measured on 2026-12-27 in headless Chrome, with tens of thousands of made-up photos and tiny thumbnails:

| Action                                | Just opened | All drawn |
|---------------------------------------|-------------|-----------|
| Move to the next photo                | 0.07 s      | 0.09 s    |
| Move down a row                       | 0.03 s      | 0.13 s    |
| Pick a photo                          | 0.05 s      | 0.34 s    |
| Draw every photo, in the background   | -           | 8.8 s     |

Reading is not the slow part. Immich returned a timeline of that size in 0.6 s, and sorting it took 12 ms.

## In Scope

The way the grid draws more photos follows D1 in [the decisions](2-decisions.md).

- The grid no longer draws every photo in the background. It draws those on screen and some beyond, and more as the user scrolls.
- Picking, moving and selecting are as quick at the end of a long grid as at its start: under 0.1 s in the measurement above.
- Going back to the grid from a photo far down is as quick as from the first one, and shows that photo.
- The arrow keys move through every photo, and the grid scrolls along.
- A range selected with Shift and a click includes the photos between that are not drawn.
- "Group by time", the count beside each year, "Delete the culled" and the number of photos still cover the whole album.

## References

### Task

- src/page/views/grid/photo-cells.tsx - open first: it chooses which photos are drawn
- src/page/hooks/grid/use-growing-count.ts - open with it: it adds the 500 at a time
- src/page/hooks/use-photo-list.ts - open when changing the arrow keys, since it counts a row's photos from the cells drawn
- src/page/hooks/use-scroll-into-view.ts - open when scrolling to a photo that is not drawn yet
- src/immich/asset-searcher.ts - open when judging option 3 of D1, since it already follows Immich's pages
