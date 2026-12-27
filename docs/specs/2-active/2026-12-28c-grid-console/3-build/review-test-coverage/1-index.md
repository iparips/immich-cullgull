---
created: 2026-12-28
updated: 2026-12-28
---

# Build Test Coverage

Coverage is strong: every changed function runs in the tests, and 504 of the 515 branches in changed files do. Counts are from the final tree, after the review's fixes.

- [2-culling-and-server.md](2-culling-and-server.md) - the culling rules, and favourites on the server
- [3-session.md](3-session.md) - saving changes, and moving photos
- [4-grid-drawing.md](4-grid-drawing.md) - rows, months, scrolling and the grid's place
- [5-grid-hooks.md](5-grid-hooks.md) - what the grid's keys, clicks and buttons do
- [6-open-photos.md](6-open-photos.md) - one photo, side by side, and which view shows
- [7-shortcuts-and-views.md](7-shortcuts-and-views.md) - the shortcuts, the focus on buttons, and the components

Every class belongs to the culling page, but for FavouriteRepository (Immich client). In each file, [y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Views["AlbumView, GridConsole, CompareToolbar, PhotoToolbar [Culling Page]<br/>Responsibility: show each view's controls in sections"]
    Screen["useScreen [Culling Page]<br/>Responsibility: choose which view shows, and keep the grid's place"]
    Actions["GridActions, GridOpener, SelectionActions, PhotoActions, CompareActions [Culling Page]<br/>Responsibility: say what each key and button does"]
    Moves["MoveActionFactory, MoveAction [Culling Page, new]<br/>Responsibility: label each delete or archive, and say what blocks it"]
    Keys["Shortcut, KeyNames, useShortcuts [Culling Page]<br/>Responsibility: run the keys and list them in a pane"]
    Drawing["GridListing, GridRows, GridScreen, GridScroller, GridPlace [Culling Page]<br/>Responsibility: work out what to draw and where to scroll"]
    Compare["GroupComparison, SelectionComparison [Culling Page]<br/>Responsibility: hold the photos side by side"]
    Session["MarkSaver, GroupMover, SessionPhotoMover [Culling Page]<br/>Responsibility: make every change to the open album"]
    State["CullState, CullAlbum, GroupRest [Culling Page]<br/>Responsibility: hold the culling rules"]
    Api["PageApi [Culling Page]<br/>Responsibility: call the page's own server"]
    Server["PhotoRoutes [Culling Page]<br/>Responsibility: check and answer the page's requests"]
    Immich["FavouriteRepository [Immich Client]<br/>Responsibility: read and change favourites in Immich"]

    Views --> Screen
    Views --> Actions
    Views --> Moves
    Views --> Keys
    Views --> Drawing
    Screen --> Compare
    Screen --> Drawing
    Actions --> Moves
    Actions --> Keys
    Actions --> Compare
    Actions --> Session
    Moves --> Session
    Moves --> State
    Compare --> Session
    Session --> State
    Session --> Api
    Api --> Server
    Server --> Immich
```

Arrows: uses-relationship (client to supplier).

## Gaps

- SessionPhotoMover.archivePhotos has no test where the server refuses. The same refusal is tested through SessionPhotoMover.trashUnpicked.
- GridPlace.findFocus has no test where nothing had the focus, which needs an empty grid.
- The other nine uncovered branches guard values that cannot be missing in use, such as a list not yet on the page.
- happy-dom does no layout, so the tests stub the size of the grid. The handoff lists what the builder checked in Chrome instead.
