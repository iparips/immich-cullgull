---
created: 2026-12-28
updated: 2026-12-28
---

# Requests, Names And Messages

## PageApi

```text
[y] listAddableAlbums, addToAlbum and addToNewAlbum send their request and return the answer
```

- page-api.test.ts: one case for each

Gaps: none.

## AddedAlbums

```text
add(photoIds, name)
  [y] a copy, with the first left as it was
mergeInto(names)
  [y] a photo with names -> gains this one last
  [y] a photo without -> gains its first
  [y] a photo that has it -> unchanged
  [y] a photo not added -> keeps its array
```

- added-albums.test.ts: one case for each line, and one for two adds of a photo

Gaps: none.

## CullSessionRepository

```text
addAlbumName(photoIds, name)
  [i] names read -> merged at once
  [i] not yet -> kept until they are
setOtherAlbumNames(names)
  [i] merges the names added so far
```

- session-album-adder.test.ts: names read, still being read, and never read

Gaps: none.

## AlbumAddReport.describe

```text
[y] some added, or none
[y] some already in it
[y] refused with no_permission, for one photo or several
[y] refused without a reason, or with another
[y] not remembered -> said last
```

- album-add-report.test.ts: one case for each

Gaps: none.

## SessionAlbumAdder

```text
send(albumName, failureText, sendFn)
  clears the message
  [y] answered -> adds the name and the report
  [y] refused -> says why, and changes no name
```

- session-album-adder.test.ts: both ways, for addToAlbum and addToNewAlbum
- session-album-adder.test.ts: adds while photos are being moved, and keeps the move's message

Gaps: none.

## Moves That End After An Add

The review's fix for Build-1 changed these three.

```text
SessionUndoer.undoMove(move)
  [y] works -> adds its report to the message
  [y] fails -> adds the reason to the message
SessionPhotoMover.trashGroupUnpicked()
  [y] all moved -> closes the group, and keeps the message
  [y] some kept -> stays on the group
GroupMover.moveOn(message)
  [y] given a message -> shows it
  [y] given none -> clears it
```

- session-album-adder.test.ts: keeps the report of the add when an undo works, and when it fails. The review added both
- session-album-adder.test.ts: keeps the report of the add when deleting the rest of a group closes the group. The review added this one
- session-photo-mover.test.ts: stays on the group, reloads the album and names what was kept when some are
- use-cull-session.test.ts: its cases on moveOn

Gaps: none.
