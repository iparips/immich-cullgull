---
created: 2026-12-27
updated: 2026-12-27
---

# Build Order

Each step is one commit that leaves the tests green. fallow fails code that nothing uses, so each step brings its own callers.

1. Renames and moves alone, per the table in [interfaces](interfaces/1-index.md). No behaviour or message changes.
2. The mark: the two tags, the to-archive mark in place of archived, and ScopeFilter hiding an album's archived photos. PhotoTrasher compares only the photos it sent. ArchiveRepository.archive and ArchiveRepository.unarchive go, since nothing calls them until step 4. README: Culls, and the mark.
3. One request for every delete: BatchMover, MovedPhotos, MoveOutcome, MarksRequest without archiveIds, and PhotoMover.applyMarks in place of its trash and trashCulled. SessionTrasher's parts split, per [the session interfaces](interfaces/5-session.md). No behaviour changes, but for the log line, and "Nothing was moved" in messages.
4. Finishing a group: archiveIds, PhotoArchiver, ArchiveRepository's bulk calls, TagRepository.tag and TagRepository.untag taking lists, MarkRepository.removeArchivedMarks, MarkRepository.restoreMark, GroupRest, FinishLabel, MoveBlocker, LastMove and MoveUndoer. README: Archiving, and the undo.
5. The grid: "Archive the marked" and "Archive the selected", with MoveButton. README: the two buttons.

After step 2 a photo can be marked for archiving, but nothing archives it until step 4. The steps are therefore merged together.

## What Commit cd109ac Changed

Commit cd109ac, made after this design was written, opens the timeline newest first and draws a long grid in batches. It moves some of the lines this design cites, and makes three differences:

- AlbumCell is rendered from PhotoCells in src/page/views/grid/photo-cells.tsx, not from AlbumGrid. So the prop isToArchive is passed there.
- use-album-grid.ts reads isTrashing too, so step 1 of the build order renames it there. GridToolbar and ListControls take onSort, which stays.
- CullSessionRepository.replaceAlbum takes an order, which defaults to the order showing. AlbumReloader.reload passes none, so an undo keeps the order.

## Logging

PageServer logs every move today, under a message that names only the trash.

| Priority | Point                              | Level | Message shape                                                         |
|----------|------------------------------------|-------|-----------------------------------------------------------------------|
| 1        | PageServer.handle, a move stopped  | ERROR | Move stopped: album ID, trashed N, archived N, kept N, cause: failure |
| 2        | PageServer.handle, a move finished | INFO  | Moved: album ID, trashed N, archived N, kept N                        |

The path it watches becomes `/^\/api\/albums\/([^/]+)\/(?:apply-marks|archive)$/`. Steps 3 and 5 add one half each. A refusal and a failed undo are logged already, by PageServer's handling of MoveRefusal and ImmichError.
