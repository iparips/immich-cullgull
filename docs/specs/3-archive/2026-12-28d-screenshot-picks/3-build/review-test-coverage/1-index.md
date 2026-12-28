---
created: 2026-12-28
updated: 2026-12-28
---

# Build Test Coverage

Coverage is strong: every function in the changed files runs in the tests, and 354 of their 357 branches do. Counts are from the final tree, after the review's fixes.

- [2-server.md](2-server.md) - the Mistral client, reading, merging, the route, the settings and the log
- [3-page.md](3-page.md) - the request, the hooks and the views

In each file, [y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Grid["SummariseButton, GridOpener.summarise [Culling Page, new]<br/>Responsibility: send the selected screenshots to the new screen"]
    Screen["useScreen [Culling Page]<br/>Responsibility: choose the view, and hold the photos sent"]
    View["WeeklyPicksView, SentScreenshots, PicksList [Culling Page, new]<br/>Responsibility: show the list beside its screenshots"]
    Read["useWeeklyPicks [Culling Page, new]<br/>Responsibility: ask for the picks, and cancel on closing"]
    Copy["useCopyAndDelete [Culling Page, new]<br/>Responsibility: copy the list, then delete its screenshots"]
    Text["PicksMarkdown, PicksReport, ScreenshotCaption [Culling Page, new]<br/>Responsibility: word the list, what was left out, and the captions"]
    Api["PageApi.readWeeklyPicks [Culling Page, new]<br/>Responsibility: call the page's own server"]
    Route["WeeklyPicksRoutes [Page Server, new]<br/>Responsibility: check the request"]
    Log["PageServer.logPicks [Page Server, new]<br/>Responsibility: log counts alone"]
    Reader["WeeklyPicksReader [Page Server, new]<br/>Responsibility: read four at once, and sort the outcomes"]
    Shot["ScreenshotReader, ScreenshotAnswer, WebAddress [Page Server, new]<br/>Responsibility: ask about one screenshot, and check the answer"]
    Merge["PickMerger, MergeAnswer [Page Server, new]<br/>Responsibility: join the picks about one thing"]
    Sender["MistralRequestSender, MistralAnswer [Mistral Client, new]<br/>Responsibility: ask Mistral, wait and try again"]

    Grid --> Screen
    Screen --> View
    View --> Read
    View --> Copy
    View --> Text
    Copy --> Text
    Read --> Api
    Api --> Route
    Log --> Route
    Route --> Reader
    Reader --> Shot
    Reader --> Merge
    Shot --> Sender
    Merge --> Sender
```

Arrows: uses-relationship (client to supplier).

## Gaps

- The three uncovered branches are in code this change did not add: two in use-album-grid.ts and one in api-routes.ts.
- The wiring in main.ts, with its time limit of none for this path, is outside coverage. The handoff says a reading held for 260 s arrived.
- happy-dom does no layout, so no test sees the columns or the size of a large screenshot. The handoff covers these by hand.
- No test shows how well the model reads. The acceptance criteria do, with a real key.
