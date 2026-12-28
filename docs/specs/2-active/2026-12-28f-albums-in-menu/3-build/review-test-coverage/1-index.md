---
created: 2026-12-28
updated: 2026-12-28
---

# Build Test Coverage

Coverage is strong: every changed function runs in the tests, and the only branch missed in new code cannot be reached. The counts are from the final tree, after the review's fixes.

- [2-server.md](2-server.md) - Immich's albums, the outcomes, the routes and the log
- [3-session.md](3-session.md) - the page's requests, the changes to albums, and undo
- [4-card-and-menu.md](4-card-and-menu.md) - the card's lines, the ticked albums, and their views

In each file, [y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Card["CardAlbums, useCardRoom, CardLines, TextMeasurer [Culling Page, new]<br/>Responsibility: fit a photo's albums on its card"]
    Menu["AlbumMenu, AlbumMenuChoices, TickedAlbums [Culling Page]<br/>Responsibility: tick, untick and add to albums"]
    Ticks["useAlbumTicks, AlbumTicks [Culling Page, new]<br/>Responsibility: work out the rows, and remember what came out"]
    MenuList["useAlbumMenuList, AlbumMenuList [Culling Page]<br/>Responsibility: list the albums to add to, and which are locked"]
    Undo["SessionUndoer, UndoBlocker, UndoHistory, PhotoMoveUndoer [Culling Page]<br/>Responsibility: take steps back, the latest first"]
    Remover["SessionAlbumRemover, AlbumRemovalReport, AlbumRemoval [Culling Page, new]<br/>Responsibility: take photos out and put them back"]
    Adder["SessionAlbumAdder [Culling Page]<br/>Responsibility: add photos to an album"]
    Blocker["AlbumChangeBlocker [Culling Page, new]<br/>Responsibility: allow one change at a time for each album"]
    Repo["CullSessionRepository, AlbumChange [Culling Page]<br/>Responsibility: hold the session and its other albums"]
    Api["PageApi [Culling Page]<br/>Responsibility: call the page's own server"]
    Server["PageServer, AlbumRemovalRoutes, AnswerLogger [Page Server]<br/>Responsibility: check, answer and log requests"]
    Service["AlbumRemover, AlbumAdder, PhotoAnswers [Page Server]<br/>Responsibility: sort Immich's answers into an outcome"]
    Immich["AlbumReader, AlbumWriter [Immich Client]<br/>Responsibility: read albums, and change what they hold"]

    Menu --> Ticks
    Menu --> MenuList
    Menu --> Remover
    Menu --> Adder
    Ticks --> Blocker
    MenuList --> Api
    Undo --> Remover
    Undo --> Blocker
    Undo --> Repo
    Remover --> Blocker
    Remover --> Repo
    Remover --> Api
    Adder --> Blocker
    Adder --> Repo
    Adder --> Api
    Api --> Server
    Server --> Service
    Server --> Immich
    Service --> Immich
```

Arrows: uses-relationship (client to supplier). CardAlbums is drawn alone, since it only reads the albums it is given.

## Gaps

- happy-dom does no layout, so only the builder's Chrome checks cover the card's line height, its line clamp and the menu's styles.
- useCardRoom returns early when its box is missing, which cannot happen, since CardAlbums always draws it.
- buildAlbumAddServices in src/main.ts has no test, like the rest of that file.
