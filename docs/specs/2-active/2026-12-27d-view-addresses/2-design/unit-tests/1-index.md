---
created: 2026-12-27
updated: 2026-12-27
---

# Unit Test Plan

- [2-groups.md](2-groups.md) - PhotoGroup, TimeGrouper and CullState
- [3-group-actions.md](3-group-actions.md) - finishing, opening and deleting groups
- [4-storing-groups.md](4-storing-groups.md) - GroupRepository and the session that uses it
- [5-addresses.md](5-addresses.md) - AlbumAddress, AddressedView and the album's name
- [6-moving-between-views.md](6-moving-between-views.md) - the page driven by its address, and the browser's history
- [7-moving-between-groups.md](7-moving-between-groups.md) - finishing a group, and leaving one
- [8-server.md](8-server.md) - serving the page at its addresses

## What The Test Environment Does

Tried on 2026-12-27 in happy-dom 21.0.4, with Vitest 4.1.12:

- pushState, replaceState and history.state work, and going back sends popstate. That arrives later, so a test waits for it.
- replaceState drops every step after the current one, unlike Chromium. So no test can go forward after an address was replaced.
- The address and localStorage carry over from one test to the next in a file.
- crypto.randomUUID works.

## Shared Setup

- src/testUtils/move-in-history.ts (new) exports moveInHistory(steps). It calls history.go inside act, so -1 goes back, and resolves once popstate has arrived.
- Every file that opens an album clears localStorage before each test: kept-groups.test.ts, use-cull-session.test.ts, cull-session-factory.test.ts, mark-saver.test.ts, album-view.test.tsx and app.test.tsx.
- A test that renders App first pushes the address it needs, with no state. For app.test.tsx that is /.
- album-view.test.tsx renders App rather than AlbumView, after pushing the address under test, with a listAlbums mock that returns the album. The tests it has now keep their assertions, bar those named in these files.
- A reload is tested by unmounting and rendering again. The address, history.state and localStorage stay, as they do in a browser.
