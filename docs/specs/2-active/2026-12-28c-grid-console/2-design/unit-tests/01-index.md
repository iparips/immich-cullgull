---
created: 2026-12-28
updated: 2026-12-28
---

# Unit Tests

One entry per method that changes, with the logic its tests assert against, then the cases.

- [02-rows-and-months.md](02-rows-and-months.md) - GridListing, GridRows and DrawnPhotos
- [03-scrolling.md](03-scrolling.md) - GridScreen, GridScroller and useDrawnPhotos
- [04-returning.md](04-returning.md) - GridPlace and usePhotoList
- [05-culling.md](05-culling.md) - CullAlbum, CullState and GroupRest
- [06-session.md](06-session.md) - SessionPhotoMover and GroupMover
- [07-shortcuts.md](07-shortcuts.md) - the shortcuts, the pane, and the focus of buttons
- [08-grid.md](08-grid.md) - GridArrangement, GridOpener, GridActions, PhotoCells and useAlbumGrid
- [09-console.md](09-console.md) - GridConsole and its sections
- [10-comparing.md](10-comparing.md) - MoveAction, CompareActions and the two comparisons
- [11-views.md](11-views.md) - one photo, UndoButton, useScreen and AlbumView
- [12-favourites.md](12-favourites.md) - changing a favourite, in every layer

## The Test Environment

- happy-dom does no layout. stubGridLayout in src/testUtils/fake-layout.ts gives the grid its columns and its place on the page. Without it the grid measures one column.
- Its window is 768px high.
- It leaves the page scrolled when the view changes. In a browser a view that fills the window puts it back to the top. Cases on returning call window.scrollTo(0, 0) while that view shows.
- fireEvent.click has a detail of 0, as a key press does. Pass a detail of 1 for a mouse click.
- Tried on 2026-12-28 in happy-dom 21.0.4: a dialog opens with showModal and closes, and a click keeps its detail.
- Months follow the local time zone, so give test photos dates in the middle of a month.

## Hooks Tested Through Their Views

usePhotoView is covered by photo-view.test.tsx, and useCompareView by compare-view.test.tsx. The cases on the menu, the keys and the pane in 7, 10, 11 and 12 reach every line they change, so they have no entry of their own.

## New Test Helpers

albumGridProps in src/testUtils/album-grid-props.ts (new) gives AlbumGrid every prop but its session.

aGridListing in src/testUtils/a-grid-listing.ts (new) builds a GridListing from photo IDs and the starts of its months. The tests of GridScreen, GridScroller, GridPlace and useDrawnPhotos use it where they pass IDs today.

## Existing Tests That Change

Labels, props and method names change in every test file of the three views, in album-view.test.tsx and in cull-session-factory.test.ts. Beyond that:

- compare-view.test.tsx, "finishing the group": the cases on a cull with no pick and on archiving from the same button go. The rest follow [10-comparing.md](10-comparing.md).
- grid-drawing.test.tsx, on the height and gap of rows: reads --cell-height and --heading-height in place of gridAutoRows.
- grid-viewing.test.tsx: the cases on F go. With no groups, "Compare group" is disabled, where it was missing.
- album-grid.test.tsx, "moves a whole row": takes its columns from stubGridLayout.
- album-grid.test.tsx, "does nothing with Enter when there are no groups": goes. GridOpener's case on opening the focused photo replaces it.
- archive-buttons.test.tsx, trash-culled-button.test.tsx and trash-unpicked-button.test.tsx: replaced, per [09-console.md](09-console.md).
- finish-label.test.ts goes, with its class.
- session-photo-mover.test.ts: per [06-session.md](06-session.md).
