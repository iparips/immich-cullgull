---
created: 2026-12-27
updated: 2026-12-27
---

# Archiving And Trashing Tests

All in src/server/moves/tests/.

## BatchMover

Tests land in batch-mover.test.ts (new). The batch cases of rest-trasher.test.ts move there.

### move

```text
send 500 at a time, one after another
all sent: every ID moved, no failure
one refused: stop, and return what readMovedIdsFn finds, with the failure
readMovedIdsFn fails too: return the finished batches, and say to reload
```

```text
1200 photos
  sends three batches, and reports every ID moved without calling readMovedIdsFn
  the second batch refused
    sends no third batch, and reports what readMovedIdsFn returns
    readMovedIdsFn throws
      reports the first 500, and says the album could not be read again
no photos
  sends nothing, and reports none moved
```

### sendAll

```text
send 500 at a time, one after another, and let a refusal through
```

```text
700 photos
  sends two batches
  the first refused
    rejects, and sends no second batch
```

## PhotoTrasher

Tests land in photo-trasher.test.ts, moved from src/server/tests/.

### trash

```text
no photos: return at once
throw MoveRefusal when the trash is off
BatchMover.move, finding what moved as the sent photos gone from the album
```

```text
the trash is off
  throws MoveRefusal, and sends nothing
a batch refused, and one of the photos sent is gone from the album
  reports that one moved
no photos
  asks Immich nothing
```

### restore

```text
BatchMover.sendAll with AssetTrasher.restore
```

Its test of 700 photos stays.

### refuseWhenTrashIsOff

Covered by PhotoTrasher.trash above, and by PhotoMover.applyMarks below.

## PhotoArchiver

Tests land in photo-archiver.test.ts (new).

### archive

```text
BatchMover.move, finding what moved as the sent photos now in the archive
remove the marks of those moved, in batches
marks not removed: keep the first failure, or else say so
```

```text
every photo archived
  removes their marks after archiving, and reports no failure
  removing the marks fails
    reports them archived, with "The marks could not be removed." and the reason
archiving refused, and one photo is in the archive all the same
  removes that photo's marks alone, and reports it moved with the failure
```

### unarchive

```text
BatchMover.sendAll with ArchiveRepository.unarchive
```

```text
700 photos
  sends two batches
```
