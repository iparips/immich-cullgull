---
created: 2026-12-28
updated: 2026-12-28
---

# Unit Tests

The plan for every changed method. Moves and renames bring their tests along with only the names changed.

- [2-immich-client.md](2-immich-client.md) - reading albums with their IDs, and taking photos out
- [3-server.md](3-server.md) - the outcomes, the routes and the log
- [4-session.md](4-session.md) - the page's requests, the changes to albums, and what the page says
- [5-taking-out-and-putting-back.md](5-taking-out-and-putting-back.md) - the requests, and what the session shows around them
- [6-undo.md](6-undo.md) - the undo button's history, and what blocks it
- [7-card-hooks.md](7-card-hooks.md) - the card's lines, the measuring of text, and sorting by name
- [8-menu-hooks.md](8-menu-hooks.md) - the ticked albums, and those to add to
- [9-views.md](9-views.md) - the card, the menu and the undo button

## Test Helpers

- aPageApi (src/testUtils/a-page-api.ts) renames readOtherAlbumNames to readOtherAlbums, and gains spies for PageApi.removeFromAlbum and PageApi.putBackInAlbum.
- aCullSession (src/testUtils/a-cull-session.ts) starts with otherAlbums as {}, hasOtherAlbumsFailed as false and changingAlbums as an empty map. Its mock of CullSession.removeFromAlbum resolves to an empty list.
- albumGridProps (src/testUtils/album-grid-props.ts) gives openAlbum as { id: 'album-1', name: 'Holiday' }.
- aFakeAlbumAdder (src/server/tests/fakes.ts) gains an AlbumRemover on the same AlbumWriter, and a mock of AlbumWriter.removePhotos.
- stubCardRoom (src/testUtils/fake-layout.ts, new) takes a number of lines and a width in letters. happy-dom does no layout and has no canvas, so it replaces the clientHeight and clientWidth getters of HTMLElement.prototype, and TextMeasurer.measure with the length of the text. The test of TextMeasurer.measure itself does not use it. happy-dom defines both getters there, checked on 2026-12-28.

A test file holds 240 lines, not counting blank ones and comments. page-server.test.ts has 227, album-grid.test.tsx 229 and album-view.test.tsx 219, so new cases go in files of their own.
