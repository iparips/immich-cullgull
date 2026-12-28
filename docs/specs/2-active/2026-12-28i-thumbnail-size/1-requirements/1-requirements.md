---
created: 2026-12-28
updated: 2026-12-28
---

# Enlarge the grid's thumbnails with a slider

## Motivation

Every photo in the album grid is fitted into a box 160 pixels tall and as wide as its column. Columns are at least 190 pixels wide, so a wider window mostly adds columns rather than enlarging photos. To see a photo much larger, the user must open it.

## In Scope

The slider:

- It sits at the bottom of the View section in the grid's console, below "Delete group", as a block of its own.
- It is labelled "Thumbnail size".
- Its lowest setting is the size drawn before this change, and is where it starts for a new user.
- Moving it right enlarges the box in both directions, so that landscape and portrait photos both grow, and the grid fits fewer to a row.
- The grid follows while the slider is dragged, not only on release.

The size is remembered:

- One size is kept in the browser's localStorage, for every album and the timeline.
- It survives a reload, and returning to the grid from another view.
- When nothing usable is stored, or the browser refuses to store it, the slider still works and starts at its lowest setting.

The pictures stay sharp:

- Above the lowest setting, the grid loads Immich's previews once a photo could be drawn larger than a default thumbnail fills sharply on that screen's pixel density. The choice is made for the whole grid, so a photo limited by its column's width may load its preview a little early.
- The thumbnail shows until the preview has loaded, and stays if the preview fails to load.
- At the lowest setting the grid loads only thumbnails, as before this change, even on a screen where a preview would look sharper.

The grid at any size:

- Photos keep their shape, uncropped.
- Marks, group label, file name and file size keep their text size, and stay within the photo's cell.
- The focused photo stays in view if it was wholly in view. Otherwise the first photo of the top row does.
- The up and down arrows still move by one row.
- The selection, the filters and the groups are unchanged.

The keyboard:

- After the slider is moved with the mouse, the grid's shortcuts work at once, with no click elsewhere first.
- Reached with Tab, the slider keeps the focus, and the arrow keys move it.

The user guide changes in two places. docs/user/3-finding-photos.md describes the slider under "Filters and Order", and docs/user/8-settings-and-saved-data.md lists the size under "Kept in the Browser".

The settled decisions and the assumptions are in [2-decisions.md](2-decisions.md).

## References

### Task

- src/page/hooks/grid/drawing/grid-rows.ts - open first: the cell height is a constant here, and every scroll position is worked out from it
- src/page/views/grid/album-cell.tsx - open when choosing between thumbnail and preview, and for how a cell scrolled past stops loading
- src/page/styles.css - open when sizing cells: .grid sets the narrowest column and .cell img the photo's height
- src/page/hooks/grid/drawing/grid-scroller.ts - open when keeping the place in the grid as the size changes
- src/page/views/grid/console/view-section.tsx - open when adding the slider's block
- src/page/hooks/shortcuts/use-shortcuts.ts - open when giving the keyboard back, since keys typed into any input are ignored
