---
created: 2026-12-27
updated: 2026-12-27
---

# Route Tests

## AlbumRoutes And PhotoRoutes

Tests land in src/server/routes/tests/api-routes.test.ts, through ApiRoutes.handle.

### AlbumRoutes.readAlbum, applyMarks and archive

```text
readAlbum: photos, the three lists of marks, looked-at IDs and settings
applyMarks and archive: check every ID, answer PhotoMover's outcome
```

```text
an album opened
  answers with toArchiveIds beside the other marks
apply-marks
  passes on the three lists, and answers with the outcome
  an ID that is not valid, in each list
    answers 400, and calls nothing
  archiveIds missing
    answers 400, and calls nothing
archive
  passes on the photos, and answers with the outcome
  an ID that is not valid
    answers 400, and calls nothing
```

### PhotoRoutes.setMark and undo

```text
setMark: accept to-archive, and no longer archived
undo: check the four lists, call MoveUndoer.undo, answer 204
```

```text
the mark to-archive
  is passed on
the mark archived
  answers 400
undo
  passes on the four lists, and answers 204
  a list missing
    answers 400, and calls nothing
```

## PageServer

### handle

Tests land in src/server/tests/page-server.test.ts.

```text
a move that answered well: log its counts, as an error when it has a failure
MoveRefusal: 409 with its reason, as TrashRefusal today
```

```text
apply-marks, every photo moved
  logs "Moved: album album-1, trashed 2, archived 1, kept 0"
apply-marks, stopped part-way
  logs an error starting "Move stopped:", with the cause
archive
  logs the counts too
a malformed request
  logs no counts
```

## PageApi

### applyMarks, archive and undo

Tests land in src/page-api/tests/page-api.test.ts.

```text
POST the request as JSON to the path in the interfaces
```

```text
applyMarks: sends the three lists, and returns the outcome
archive: sends the photo IDs, and returns the outcome
undo: sends the four lists
```
