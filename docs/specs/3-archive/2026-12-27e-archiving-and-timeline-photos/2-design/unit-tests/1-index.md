---
created: 2026-12-27
updated: 2026-12-27
---

# Unit Tests

One heading per production method the change adds or alters, with the logic its tests assert.

- [2-immich.md](2-immich.md) - the calls to Immich
- [3-marks-and-groups.md](3-marks-and-groups.md) - reading and changing marks, and what a group's button takes
- [4-sending-to-immich.md](4-sending-to-immich.md) - archiving and trashing in batches
- [5-moves.md](5-moves.md) - the recheck, the order of the two halves, and undoing them
- [6-routes.md](6-routes.md) - the routes, the log and PageApi
- [7-session.md](7-session.md) - sending a move from the page, and showing what came of it
- [8-undo-and-messages.md](8-undo-and-messages.md) - undoing a move, and what the page says
- [9-views.md](9-views.md) - the buttons and labels

Cases in today's tests that no file here mentions stay, under the names in [the interfaces index](../interfaces/1-index.md). Tests of a removed method go with it.

## Fakes And Builders

- aFakeImmich in src/server/tests/fakes.ts gains the archiveRepository, with readArchivedIds, archive and unarchive mocked. It also mocks removeArchivedMarks and restoreMark on the MarkRepository, and restore on the AssetTrasher. Its function is near ESLint's 20 lines, so the mark mocks go in a helper.
- aPageApi in src/testUtils/a-page-api.ts spies on applyMarks, archive and undo in place of trash, trashCulled and restore.
- aCullState in src/testUtils/a-cull-session.ts takes toArchiveIds in place of archivedIds. aCullSession has isMoving, lastMove: null, and a mock for each method of CullSession.
- AlbumContents literals in five tests name toArchiveIds: use-cull-session, cull-session-factory, mark-saver, album-view, and api-routes, which expects one.

## Only Renamed

These change by a name alone, so their tests do too, and gain no case:

- PhotoMarks.build, PhotoMarks.setMark and PhotoMarks.remove, and CullAlbum's methods, in src/culling/tests/cull-album.test.ts
- CullSessionRepository.replaceAlbum, MarkSaver.toggle and GroupMover.moveOn, in src/page/hooks/tests/use-cull-session.test.ts and src/page/session/tests/mark-saver.test.ts
- GridActions.compareGroup in src/page/views/grid/tests/album-grid.test.tsx, and PhotoActions.viewGroup in src/page/views/photo/tests/photo-view.test.tsx
