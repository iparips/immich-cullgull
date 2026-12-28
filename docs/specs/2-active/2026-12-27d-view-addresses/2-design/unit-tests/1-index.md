---
created: 2026-12-27
updated: 2026-12-28
---

# Unit Test Plan

- [2-groups.md](2-groups.md) - PhotoGroup, TimeGrouper and CullState
- [3-group-actions.md](3-group-actions.md) - finishing, opening and deleting groups
- [4-storing-groups.md](4-storing-groups.md) - GroupRepository and the session that uses it
- [5-addresses.md](5-addresses.md) - AlbumAddress, ViewFinder and the album's name
- [6-moving-between-views.md](6-moving-between-views.md) - the page driven by its address, and the browser's history
- [7-moving-between-groups.md](7-moving-between-groups.md) - finishing a group, and leaving one
- [8-server.md](8-server.md) - serving the page at its addresses
- [9-filters.md](9-filters.md) - the filters, to and from an address

## What The Test Environment Does

Tried on 2026-12-27 in happy-dom 21.0.4, with Vitest 4.1.12:

- pushState, replaceState and history.state work, and going back sends popstate. That arrives later, so a test waits for it.
- replaceState drops every step after the current one, unlike Chromium. So no test can go forward after an address was replaced.
- The address and localStorage carry over from one test to the next in a file.
- crypto.randomUUID works.
- A spy on Storage.prototype is ignored once localStorage has been used, and can leak into the next test. A spy on window's localStorage getter does neither. Tried on 2026-12-28.

## Shared Setup

- src/testUtils/reset-browser.ts (new), named under setupFiles in vite.config.mts, clears localStorage and puts the address back to / before each test. It does nothing in the node environment, which has no window.
- src/testUtils/render-album.tsx (new) exports renderAlbum(fake, album, view = ''). It has listAlbums answer with that album, pushes its address with view at the end, and renders App. fake is what aPageApi returns.
- src/testUtils/move-in-history.ts (new) exports moveInHistory(steps). It calls history.go inside act, so -1 goes back, and resolves once popstate has arrived.
- Five files call renderAlbum where they now render AlbumView, and keep their assertions bar those named in these files. They are album-view, album-weekly-picks, archiving-a-photo and closing-a-group in src/page/views/tests, and taking-photos-out in src/page/views/grid/album-menu/tests.
- A reload is tested by reloadPage(fake), also in render-album.tsx, which unmounts and renders App again. The address, history.state and localStorage stay, as they do in a browser.
