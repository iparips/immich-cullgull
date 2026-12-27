---
created: 2026-12-27
updated: 2026-12-27
---

# Move Tests

All in src/server/moves/tests/. photo-mover.test.ts is today's src/server/tests/rest-trasher.test.ts, moved.

## PhotoMover

Tests land in photo-mover.test.ts.

### applyMarks

```text
read the marks, and the archive when there are keepers
keepers given, none still picked: throw MoveRefusal
archivable: archiveIds still marked to archive
trashable: with keepers, trashIds not picked, marked to archive or archived
           without, trashIds still culled
trashable is not empty and the trash is off: throw MoveRefusal
archive archivable. On a failure, stop
trash trashable
kept: everything asked for that did not move
```

```text
keepers given, none still picked
  throws MoveRefusal, and archives and trashes nothing
a photo to trash, and the trash is off
  throws MoveRefusal, and archives nothing
only photos to archive, and the trash is off
  archives them
a keeper still picked
  archives the marked before trashing the rest
  keeps a photo picked since
  keeps a photo marked to archive since
  keeps a photo archived in Immich since
no keepers
  trashes a photo still culled
  keeps a photo with no mark
  does not read the archive
a photo no longer marked to archive
  keeps it
archiving fails
  trashes nothing, and reports every other photo kept, with the failure
every photo archived, but their marks not removed
  trashes nothing, and reports the archived photos, the kept ones and the failure
trashing fails after archiving worked
  reports the archived photos, the kept ones and the failure
```

### archive

```text
PhotoArchiver.archive, with those that did not move as kept
```

```text
an unmarked photo
  is archived without reading the marks
archiving fails
  reports the photos kept, with the failure
```

## MoveUndoer

Tests land in move-undoer.test.ts (new).

### undo

```text
restore the trashed, add the culls, add the marks to archive, unarchive
let the first failure through
```

```text
photos trashed and archived, one of them culled and one marked to archive
  makes the four calls in that order, each with its own photos
restoring fails
  adds no mark, and unarchives nothing
adding a mark fails
  unarchives nothing
only photos trashed
  adds no mark, and unarchives nothing
```
