---
created: 2026-12-27
updated: 2026-12-27
---

# Session Tests

New test files sit in src/page/session/moves/tests/. The trashing block of src/page/hooks/tests/use-cull-session.test.ts moves to session-photo-mover.test.ts there, since the hook only opens the session. Its cases stay, sending applyMarks. The tests open the session with CullSessionFactory.open and aPageApi.

## SessionPhotoMover

### finishGroup

Tests land in session-photo-mover.test.ts.

```text
no current group: do nothing
send GroupRest.buildMarksRequest for the group's photos
nothing kept: move on, before the photos leave the album
show the outcome
```

```text
a group with a pick, a photo marked to archive and one unmarked
  sends the three lists
  everything moved
    moves on to the next group, marking the whole group looked at
    drops the trashed and the archived photos, and reports both
a group with a cull, no pick and one unmarked photo
  sends the cull alone, moves on, and leaves the unmarked photo in the album
a group whose every photo is marked to archive
  moves on once, to the next group and not the one after
archiving worked and trashing failed
  stays on the group without the archived photo, and reads the album again
  offers to undo the archived photo
a group with no marks
  sends nothing
```

### finishPhotos, trashUnpicked, archiveMarked and archivePhotos

Tests land in session-photo-mover.test.ts.

```text
finishPhotos: as finishGroup, without moving on
trashUnpicked: the unpicked and unmarked, with their keepers, and nothing to archive
archiveMarked: every photo marked to archive, whatever the year
archivePhotos: the photos given, through PageApi.archive
```

```text
finishPhotos with a photo marked to archive
  sends it, and marks nothing looked at
trashUnpicked with a photo marked to archive
  sends no photo to archive, and leaves that photo out of the photos to trash
trashUnpicked with no pick
  sends nothing
archiveMarked
  sends the marked photos alone, with no keeper
archivePhotos with a picked and a culled photo
  sends both, and drops both from the album
```

### trashCulled

Tests stay in src/page/session/tests/cull-session-factory.test.ts, and expect applyMarks with the culled photos, nothing to archive and no keeper.

## MoveSender

### applyMarks and archive

Covered through SessionPhotoMover, in session-photo-mover.test.ts.

```text
nothing to send, or photos already moving: return null
isMoving while the request is out
refused: show the message, read the album again, return null
```

Today's cases for a refusal, and for changes ignored meanwhile, cover it.

## AlbumReloader

### reload

Its body is unchanged. Today's cases for reading the album again cover it.
