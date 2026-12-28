---
created: 2026-12-28
updated: 2026-12-28
---

# Unit Tests

One entry for each production method that changes. No test calls a real Immich.

- [2-immich-client.md](2-immich-client.md) - listing the albums, adding to one and making one
- [3-server.md](3-server.md) - the last album, and the outcome of an add
- [4-requests-and-names.md](4-requests-and-names.md) - the page's requests, and the names under each photo
- [5-session.md](5-session.md) - the messages, and an add from the session
- [6-menu-parts.md](6-menu-parts.md) - which photos and albums the menu holds
- [7-menu.md](7-menu.md) - the menu's views
- [8-routes-and-log.md](8-routes-and-log.md) - the routes, and the server's log
- [9-grid.md](9-grid.md) - the right-click in the grid, and where there is no menu

## Fixtures

- Album names are made up: "Beach", "Recipes" and "Prints".
- anAddableAlbum, aPageApi and aCullSession are in src/testUtils.
- aFakeSender in src/immich/tests/fakes.ts mocks ImmichRequestSender.sendJson.
- aFakeAlbumAdder (new) in src/server/tests/fakes.ts builds AlbumAdder over a mocked AlbumWriter and LastAlbumRepository.
