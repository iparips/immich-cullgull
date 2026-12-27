---
created: 2026-12-27
updated: 2026-12-27
---

# Build Test Coverage

Coverage is strong: every function and all but 11 of 440 branches run in tests. The gaps below are small. Counts are from the final tree, after the review's fixes.

- [2-immich.md](2-immich.md) - ConcurrencyLimiter and the Immich calls
- [3-server.md](3-server.md) - the server's rules and routes
- [4-culling.md](4-culling.md) - the culling rules and the page's client
- [5-compare.md](5-compare.md) - loading, opening and zooming photos
- [6-session.md](6-session.md) - the open album's session
- [7-hooks.md](7-hooks.md) - the hooks and the viewport classes
- [8-views.md](8-views.md) - the components

In each file, [y] marks a branch covered directly, [n] one not covered, and [i] one covered only incidentally. A method with no Gaps line has none.

## Affected Classes And Changed Members

Every class is new.

```mermaid
flowchart LR
    Views["AlbumView, AlbumGrid, CompareView, ReviewView [Culling Page, new]<br/>Responsibility: show the album and take keys and clicks"]
    Actions["GridActions, CompareActions [Culling Page, new]<br/>Responsibility: say what each key and button does"]
    Session["PickSaver, GroupMover, SessionTrasher, SessionOpener [Culling Page, new]<br/>Responsibility: make every change to the open album"]
    Repo["CullSessionRepository [Culling Page, new]<br/>Responsibility: hold the open album's session"]
    State["CullState, CullAlbum, PhotoGroup, GroupRest, RestSelection [Culling Page, new]<br/>Responsibility: hold the culling rules"]
    Loader["FullSizeLoader, PixelBudget, PhotoDecoder [Culling Page, new]<br/>Responsibility: open full-size photos within the memory limit"]
    Viewport["ViewportController, TileLayout, TileLayers, LayerChooser [Culling Page, new]<br/>Responsibility: zoom and move every photo together"]
    Api["PageApi [Culling Page, new]<br/>Responsibility: call the page's own server"]
    Server["PageServer, RequestGuard, ApiRoutes [Culling Page, new]<br/>Responsibility: answer the page and refuse everyone else"]
    Trasher["RestTrasher [Culling Page, new]<br/>Responsibility: trash photos safely"]
    Immich["AlbumReader, PickRepository, AssetTrasher, ImageReader [Culling Page, new]<br/>Responsibility: make the Immich calls"]

    Views --> Actions
    Views --> Loader
    Views --> Viewport
    Actions --> Session
    Actions --> State
    Session --> Repo
    Session --> Api
    Session --> State
    Repo --> State
    Viewport --> Loader
    Api --> Server
    Server --> Trasher
    Server --> Immich
    Trasher --> Immich
```

Arrows: uses-relationship (client to supplier).

## Gaps

- SessionTrasher.trashSelection has no test for a refused trash. The same refusal is tested through SessionTrasher.trashRestOfGroup.
- ReviewView has no test of its button while a trash runs. DeleteBlocker.findReason covers that reason through CompareView.
- src/main.ts is left out of coverage by design. The review ran it once against a made-up Immich.
- The other uncovered branches are fallbacks for values that cannot be missing in use, such as a request with no Host header.
- No test opens a real image or draws a real canvas, since happy-dom does neither. The builder measured both in Chrome.
