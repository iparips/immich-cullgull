---
created: 2026-12-28
updated: 2026-12-28
---

# Handoff to Review

Built on 2026-12-28 from base commit 0c913b4. The gate, `bun run verify`, passed after the last commit.

Departures from the design as it was written. Its files now say what the code does.

- The logging of answers moved from PageServer to AnswerLogger (src/server/answer-logger.ts, new), in a commit of its own before the server's removals. PageServer had no room for the new log lines. So the build has one commit more than the design counted, and a last one that only moves a test.
- buildRoutes (src/main.ts) passes one AlbumWriter to buildAlbumAddServices, which does not hold it in a local. The file had two lines left.
- CardLines gained CardLines.buildFirstLine, so that CardAlbums measures the very text that CardLines.build draws.
- CardAlbums asks a name to be one pixel narrower than the list. The browser rounds the width it gives, and a name could be cut by a fraction of a pixel.
- UndoShortcut (src/page/hooks/shortcuts/undo-shortcut.ts, new) holds the label of Z once. The design changed the same text in four places.
- The prop getAccess of TickedAlbums is getAccessFn, as the lint rule for functions asks.
- The tests of SessionAlbumRemover.putBack are in putting-photos-back.test.ts, beside session-album-remover.test.ts. The test of a whole AlbumView is in the menu's tests folder, since src/page/views/tests holds ten files.

Checked in headless Chrome with made-up photos and a stand-in for Immich: everything that 6-tasks.md lists. No frame of a scroll through 1500 photos took over 20 ms, before or after the change. The page's script time over 240 frames rose from about 70 to 150 ms.

The stand-in had no answer for reading one photo, so marking a photo was not checked in the browser past the request. No real Immich was called.

Findings cleared:

- complexity, PageServer.answer (src/server/page-server.ts): moved the logging into AnswerLogger
- max-lines, src/server/page-server.ts: the same move
- max-lines-per-function, GridActions.buildShortcuts (src/page/hooks/grid/grid-actions.ts): moved the shortcut of Z into UndoShortcut.build
- naming-convention, TickedAlbums (src/page/views/grid/album-menu/ticked-albums.tsx): renamed the prop getAccess to getAccessFn
- tests/max-lines-per-function, aPageApi (src/testUtils/a-page-api.ts): split the album spies into spyOnAlbumChanges
- tests/max-lines-per-function, the setup in taking-photos-out.test.tsx and session-undoer.test.ts: split the stubs into answerReads and answerRequests
- package size, src/page/views/tests: moved taking-photos-out.test.tsx to the menu's tests
