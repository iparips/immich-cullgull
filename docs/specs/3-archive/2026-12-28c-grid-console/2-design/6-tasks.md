---
created: 2026-12-28
updated: 2026-12-28
---

# Grid Console Build Order

## Four Parts That Can Each Ship

Build it in one session, in the order below, and review it once. Each part leaves the page whole, so the user can take it after any of them.

| Part                    | What the user gets                                                 | Needs   |
|-------------------------|--------------------------------------------------------------------|---------|
| 1. Deleting and closing | Separate delete buttons, and the grid at the group just closed     | Nothing |
| 2. The controls         | The console, the sections in both menus, Enter, the shortcuts pane | Part 1  |
| 3. Month headings       | "Group by month"                                                   | Part 2  |
| 4. Favourites           | Changing a favourite, side by side and with one photo open         | Part 2  |

Parts 3 and 4 share nothing, so either can come first. Separate specs would cost more than they save. Parts 1 and 2 both change the side-by-side menu, and parts 2 and 3 both change GridScreen. Part 1 comes first because it fixes what the user meets most.

## The Commits

Each is one commit that leaves the tests green. fallow fails code that nothing uses, so each brings its own callers and its part of the README.

### Part 1

1. Split the delete. GroupRest.buildTrashRequest, the changed methods of CullSession, SessionPhotoMover and GroupMover, MoveAction, its factory, and CommitSection. ControlSection comes with it. CommitSection replaces the grid's four move buttons inside GridToolbar, and the one button in CompareToolbar. FinishLabel goes. The next group still opens after a delete.
2. Close to the grid. The change to CullState.replaceCurrentGroup, useScreen's IDs, both comparisons, and usePhotoList's initialId. GridPlace, GridScreen.isPartlyShownAfter, and the place in GridScroller, useDrawnPhotos and PhotoCells. AlbumGridPorts gains returnPlace and onLeave. ScreenOpeners.onCompare and PhotoScreens.onCompare pass the group's IDs.

### Part 2

3. Move the three shortcut files to src/page/hooks/shortcuts. Nothing else changes.
4. Shortcut in place of the record of keys, KeyNames, and ShortcutsPane with its button in each view.
5. The sections in the two menus: PhotoPlanSection, UndoSection, AlbumHeader, PhotoTile.hasMarkButtons, and the message and header in AlbumScreen. The grid keeps its undo button, now in GridToolbar.
6. What Enter opens: CullState.findGroupToOpen, GridOpener, no F, and useBlurOnClick.
7. The console: GridConsole and its parts, GridArrangement and MarkFilter, SelectionActions, and GridScreen without a toolbar. GridToolbar goes.

### Part 3

8. The rows: GridListing, PhotoMonth, the changes to GridRows, DrawnPhotos and GridScreen.getScrollTo, usePhotoList.findInNextRowFn, MonthHeading, and "Group by month".

### Part 4

9. Rename FavouriteReader to FavouriteRepository, as [9-favourites.md](interfaces/9-favourites.md) shows. Nothing else changes.
10. Favourites, from the request to Immich through to the buttons and F.

## To Check In Chrome

happy-dom does no layout, so check these by hand in headless Chrome, with made-up photos and a stand-in server:

- Closing a group far down 40,000 photos, on screen and off, with photos above it deleted. The first frame painted must already be in place.
- Up and down across month ends, and the first and last month in view.
- Moving, picking and selecting with months on, in 40,000 photos: under 0.1 s to the next paint. The last build took 24 ms at most.
- Changing a favourite while zoomed in, with one photo and side by side: the zoom stays and no picture loads again.
- A window shorter than the console: the console scrolls by itself, and its message stays in sight.
- Enter after clicking each kind of button opens a view, and Enter on a button reached by Tab presses it.

## The View Addresses Spec

[View addresses](../../../3-archive/2026-12-27d-view-addresses/2-design/2-design.md) is designed and not built. If this spec is built first, that design needs these brought up to date:

- useScreen, which it rewrites, now closes a group by comparing IDs. Its group IDs can replace that.
- Its "Show unpicked" address parameter becomes one of three filters, and may take the month switch.
- Its "Delete group, keep photos" button goes under View.
- Its rule that the next group opens after a delete is overtaken by this spec.
- Going back with the browser must also return to the group, through GridPlace.
