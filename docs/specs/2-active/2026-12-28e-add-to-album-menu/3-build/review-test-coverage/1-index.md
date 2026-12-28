---
created: 2026-12-28
updated: 2026-12-28
---

# Build Test Coverage

Coverage is strong: every changed function runs in the tests, and 211 of the 215 branches in changed files do. The four missed were there before this build. Counts are from the final tree, after the review's fixes.

- [2-server.md](2-server.md) - Immich's albums, the last album, the routes and the log
- [3-session.md](3-session.md) - the page's requests, the names, the message and the moves
- [4-menu.md](4-menu.md) - which photos and albums the menu holds, and its views

In each file, [y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Grid["AlbumGrid, PhotoCells [Culling Page]<br/>Responsibility: pass on right-clicks and draw the menu"]
    Menu["AlbumMenu, AlbumMenuChoices, NewAlbumForm [Culling Page, new]<br/>Responsibility: offer the albums and take a name"]
    Hooks["useAlbumMenu, useAlbumMenuList, useModal [Culling Page, new]<br/>Responsibility: open the menu, read its albums and hold the keys"]
    Values["AlbumMenuTarget, AlbumMenuList [Culling Page, new]<br/>Responsibility: choose the photos, and order the albums"]
    Adder["SessionAlbumAdder, AlbumAddReport [Culling Page, new]<br/>Responsibility: send an add and say what it did"]
    Moves["SessionUndoer, SessionPhotoMover, GroupMover [Culling Page]<br/>Responsibility: move photos and keep the report of an add"]
    Repo["CullSessionRepository, AddedAlbums [Culling Page]<br/>Responsibility: hold the session and the names added"]
    Api["PageApi [Culling Page]<br/>Responsibility: call the page's own server"]
    Server["PageServer, AlbumAddRoutes [Page Server]<br/>Responsibility: check, answer and log requests"]
    Service["AlbumAdder, LastAlbumRepository [Page Server, new]<br/>Responsibility: count what was added and remember the album"]
    Immich["AlbumReader, AlbumWriter [Immich Client]<br/>Responsibility: list albums, add photos and make albums"]

    Grid --> Hooks
    Grid --> Menu
    Menu --> Hooks
    Menu --> Adder
    Hooks --> Values
    Hooks --> Api
    Adder --> Repo
    Adder --> Api
    Moves --> Repo
    Api --> Server
    Server --> Service
    Server --> Immich
    Service --> Immich
```

Arrows: uses-relationship (client to supplier).

## Gaps

- No test right-clicks a month heading. It takes the same branch as a right-click between photos, which is tested.
- buildAlbumAddServices in src/main.ts has no test, like the rest of that file.
- happy-dom does no layout, so only the builder's Chrome checks cover the menu's place on screen.
