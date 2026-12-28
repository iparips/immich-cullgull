---
created: 2026-12-28
updated: 2026-12-28
---

# Interfaces

Every new and changed type, in build order. A stub of an existing class holds only what changes.

- [2-wire-and-server.md](2-wire-and-server.md) - what page and server send each other, the Immich client, and the page's server
- [3-session.md](3-session.md) - the page's requests, the session, and the changes to albums
- [4-undo.md](4-undo.md) - removals on the undo button
- [5-the-card.md](5-the-card.md) - the card's list, and every other view that names albums
- [6-the-menu.md](6-the-menu.md) - the ticked albums, and those to add to

## Logging

AnswerLogger (new) logs these, beside the moves and adds that it takes over from PageServer. Neither holds an album's name or a photo's.

| Priority | Point                                      | Level | Message shape                                                    |
|----------|--------------------------------------------|-------|------------------------------------------------------------------|
| 1        | Immich refuses a whole removal or put-back | ERROR | Removal refused: album {id}, cause: {failure}                    |
| 1        | The same, for a put-back                   | ERROR | Put-back refused: album {id}, cause: {failure}                   |
| 2        | A removal is answered                      | INFO  | Taken out: album {id}, removed {n}, already out {n}, refused {n} |
| 2        | A put-back is answered                     | INFO  | Put back: album {id}, added {n}, already in {n}, refused {n}     |

A request that Immich does not answer is logged by PageServer.answerError, as today.

## Source References

Lines are those of commit fde4abd.

- src/immich/albums/album-reader.ts:69-101 - AlbumReader.readOtherAlbumNames, and the helpers that drop the IDs
- src/immich/albums/album-writer.ts:4-31 and 46-50 - PhotoAddition, AlbumWriter.addPhotos and AlbumWriter.throwExplained
- src/immich/immich-error.ts:2-9 - a null status means that Immich did not answer
- src/server/album-adds/album-adder.ts:11-23 and 47-57 - AlbumAdder.addToAlbum, and the counting of refusals
- src/server/routes/api-routes.ts:12-19, src/server/routes/route.ts:11-25 and src/server/routes/album-routes.ts:11-15 and 50-54 - the list of routes, the services, and the other albums
- src/server/page-server.ts:12-13, 37-50 and 61-67 - the paths and lines it logs
- src/main.ts:76-82 - buildAlbumAddServices
- src/page-api/page-api.ts:26-28 and 64-66 - the read of other albums, and the add
- src/page/session/cull-session.ts:7-19 and 42-47 - SessionContents, and the changes of CullSession
- src/page/session/cull-session-repository.ts:8-23 and 52-62 - the empty session, and the names of other albums
- src/page/session/cull-session-factory.ts:38-72 - CullSessionFactory.buildChanges and CullSessionFactory.buildMarkChanges
- src/page/session/session-opener.ts:23-30 - the read of other albums, and its failure
- src/page/session/added-albums.ts, src/page/session/session-album-adder.ts and src/page/session/album-add-report.ts - adding
- src/page/session/moves/undo-history.ts:5-35 and src/page/session/moves/session-undoer.ts:9-39 - undo
- src/page/session/moves/move-blocker.ts:23 - a delete waits for the other albums
- src/page/hooks/grid/album-menu/album-menu-list.ts:12-18, src/page/hooks/grid/album-menu/use-album-menu-list.ts:7-22 and src/page/hooks/grid/album-menu/use-modal.ts:6-15 - the menu's hooks
- src/page/hooks/albums/album-sorter.ts:3-29 - sorts names Z to A
- src/page/hooks/grid/drawing/grid-rows.ts:13 - the height of a card
- src/page/views/grid/album-menu/album-menu.tsx:12-62 and src/page/views/grid/album-menu/album-menu-choices.tsx:4-40 - the menu
- src/page/views/other-albums.tsx - the one line of names
- src/page/views/grid/album-cell.tsx:12 and 68, src/page/views/grid/photo-cells.tsx:54 and 68, src/page/views/side-by-side/compare-view.tsx:22 and 33, src/page/views/side-by-side/photo-tile.tsx:25, 36 and 72, src/page/views/photo/photo-view.tsx:10 and 19, and src/page/views/weekly-picks/sent-screenshot.tsx:52 and 68 - every reader of the names
- src/page/views/grid/album-grid.tsx:9-41 and src/page/views/album-view.tsx:85-96 - the open album's ID, and the menu
- src/page/views/sections/undo-button.tsx:7-12 - when the undo button waits
- src/page/hooks/grid/grid-actions.ts:72, src/page/hooks/side-by-side/compare-actions.ts:61, src/page/hooks/photo/photo-actions.ts:81 and src/page/views/weekly-picks/weekly-picks-view.tsx:33 - the label of Z
- src/page/styles.css:290-303, 383-406 and 480-552 - the card, the names and the menu
