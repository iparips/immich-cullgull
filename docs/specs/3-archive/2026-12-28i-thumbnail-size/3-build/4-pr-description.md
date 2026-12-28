---
created: 2026-12-28
updated: 2026-12-28
---

# Enlarge the grid's thumbnails with a slider

## Motivation

A wider window mostly adds columns to the album grid rather than enlarging its photos. To see a photo much larger, you had to open it.

## Outline

- A "Thumbnail size" slider at the bottom of the View section enlarges the grid's photos, up to three times each way. The grid follows the drag, and fits fewer photos to a row.
- The size is kept in the browser, once for every album and the timeline. Its lowest setting is the size drawn before.
- Above the lowest setting, the grid loads Immich's preview over the thumbnail once the thumbnail could look stretched. Large sizes therefore load many more bytes.
- The focused photo stays in view as the size changes, or else the first photo in sight does.
- After a drag with the mouse, the grid's shortcuts work at once. Reached with Tab, the slider keeps the focus and its arrow keys.

The build review is still to come. Its fixes will be pushed to this branch.

This feature's commits start with "Design a slider that enlarges the grid's thumbnails". The others are:

1. Take the grid's cell height from the list, so that it can change
2. Enlarge the grid's thumbnails with a slider, and remember the size
3. Load previews in the grid once its thumbnails would be stretched
4. Hand the thumbnail size build over to its review

Every other commit listed was already on the local main branch, not yet pushed, and belongs to earlier work.

## Test plan

- Unit tests cover the size, its storage, the slider, the pictures, and the grid's scrolling with taller and shorter cells. `bun run verify` passes.
- In Chrome, against a real Immich that was only read from: dragging both ways, the place in the grid, the arrow keys, another album, and scrolling fast at the largest size. The screen was not a high-density one.
- By hand, still to do: the checks in 1-requirements/3-acceptance-criteria.md of the spec, on a high-density screen.
