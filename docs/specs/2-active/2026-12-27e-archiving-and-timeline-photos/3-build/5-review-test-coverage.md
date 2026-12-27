---
created: 2026-12-27
updated: 2026-12-27
---

# Build Test Coverage

Coverage is strong: every changed function runs in tests, and the test plan's scenarios are covered but for the gaps below. It describes the final tree, after the review's fixes.

[y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class. A class with no Gaps line has none.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Views["CompareToolbar, UndoButton, Archive And Trash Buttons [Culling Page]<br/>Responsibility: show what a press will do"]
    Rules["GroupRest, FinishLabel, MoveBlocker [Culling Page]<br/>Responsibility: decide what a press takes, says and waits for"]
    Session["SessionPhotoMover, SessionUndoer, MoveSender [Culling Page]<br/>Responsibility: send a move and show what came of it"]
    Values["LastMove, MoveReport [Culling Page]<br/>Responsibility: hold and describe what moved"]
    Mover["PhotoMover, MoveUndoer [Culling Server]<br/>Responsibility: recheck the marks, and order the steps"]
    Senders["PhotoArchiver, PhotoTrasher, BatchMover [Culling Server]<br/>Responsibility: send batches and say what moved"]
    Marks["MarkRepository [Culling Server]<br/>Responsibility: read and change marks"]
    Immich["TagRepository, ArchiveRepository, ScopeFilter [Culling Server]<br/>Responsibility: call Immich"]

    Views --> Rules
    Views --> Session
    Session --> Rules
    Session --> Values
    Session --> Mover
    Mover --> Senders
    Mover --> Marks
    Senders --> Marks
    Senders --> Immich
    Marks --> Immich
```

Arrows: uses-relationship (client to supplier).

## PhotoMover And MoveUndoer

### applyMarks, archive, undo

```text
applyMarks(albumId, request)
  [y] keepers, none still picked -> refuse, move nothing
  [y] keepers -> spare the picked, the marked to archive and the archived
  [y] no keepers -> trash only the culled, archive not read
  [y] no longer marked to archive -> keep
  [y] trash off, something to trash -> refuse, archive nothing
  [y] trash off, only archiving -> archive
  [y] archiving or removing marks failed -> trash nothing
  [y] trash check failed after archiving -> report the archived
  [y] trashing failed -> report the archived and the kept
archive(albumId, photoIds)
  [y] archived, or kept with the failure
undo(request)
  [y] restore, add marks, unarchive, stopping at the first failure
```

- photo-mover.test.ts, move-undoer.test.ts

## PhotoArchiver, PhotoTrasher And BatchMover

### archive, trash, move, sendAll

```text
archive: [y] marks removed  [y] marks not removed  [y] refused, some archived
trash:   [y] no photos  [y] trash off  [y] refused, some gone
move:    [y] all sent  [y] batch refused  [y] and what moved cannot be read
sendAll: [y] refused  [i] two batches, through restore and unarchive
```

- photo-archiver.test.ts, photo-trasher.test.ts, batch-mover.test.ts

## MarkRepository, TagRepository, ArchiveRepository And ScopeFilter

```text
[y] readMarks: picked before to archive, to archive before culled
[y] setMark: the four marks, and an unpicked favourite
[y] removeArchivedMarks, restoreMark, tag, untag, archive, unarchive
[y] the album's filter leaves out archived photos
```

- mark-repository.test.ts, and the tests in src/immich/tests

Gaps: src/main.ts is left out of coverage by design, so no test checks the real tag names, to-be-deleted and to-be-archived.

## SessionPhotoMover, MoveSender And SessionUndoer

```text
finishGroup:   [y] no group  [y] no marks  [y] all moved  [y] some kept  [y] refused
finishPhotos:  [y] sent, not looked at  [n] refused
trashUnpicked: [y] no pick  [y] none to archive
archiveMarked: [y] the marked alone
archivePhotos: [y] sent whatever the marks  [n] refused  [n] none given
undo:          [y] done  [y] failed  [y] nothing to undo  [n] marks unsaved
```

- session-photo-mover.test.ts, cull-session-factory.test.ts

Gaps: finishGroup covers the same refusal. The buttons stop an undo with unsaved marks and an archive of no photos, and their own tests cover that.

## Rules, Values And Views

```text
[y] GroupRest, LastMove and MoveReport: every branch
[y] FinishLabel: each row of the design's table, no rest, and all picked
[y] MoveBlocker: each reason, in order
[y] Buttons: labels, missing, disabled, and the delete class left off
[y] Routes, PageApi and PageServer: each new path, a bad ID and the log lines
```

- group-rest, last-move, move-report, finish-label, move-blocker, compare-view, compare-selection, archive-buttons, undo-button, api-routes, page-api and page-server tests
