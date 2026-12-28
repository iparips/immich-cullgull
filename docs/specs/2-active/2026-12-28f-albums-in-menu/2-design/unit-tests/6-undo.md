---
created: 2026-12-28
updated: 2026-12-28
---

# Undo Tests

## AlbumRemoval

In src/page/session/albums/tests/album-removal.test.ts.

### without

```text
left = photoIds not among those given
null when none is left, else a removal of the same album with those left
```

```text
some of its photos are given
  keeps the others, the album and whether it was open
all of its photos are given
  returns null
```

## UndoHistory

In a new file, src/page/session/undo/tests/undo-history.test.ts. UndoHistory.describe is covered by undo-button.test.tsx, and UndoHistory.findLast by session-culler.test.ts.

### dropFrom

```text
keep the steps before the move, and the removals after it
```

```text
a delete, a cull, the move, a cull and a removal
  keeps the delete, the first cull and the removal, in that order
```

### dropRemoved

```text
each AlbumRemoval of the album becomes AlbumRemoval.without(photoIds), and goes when null
every other step stays
```

```text
two removals from Beach, one from Prints and a delete
  photos of the first Beach removal are given
    drops that removal, and keeps the other steps in order
  photos from both Beach removals are given
    keeps in each the photos not given
  a photo also taken out of Prints is given for Beach
    leaves the removal from Prints as it was
```

## UndoBlocker

In src/page/session/undo/tests/undo-blocker.test.ts.

### isBlocked

```text
isMoving: blocked
CullStep: free
PhotoMove: blocked while marks are being saved
AlbumRemoval: AlbumChangeBlocker.isBlocked for its album
```

```text
photos move
  blocks every kind of step
marks are being saved
  blocks a move, and a removal from the open album
  does not block a cull, nor a removal from another album
the album of the removal has a change under way
  blocks the removal
```

## PhotoMoveUndoer

### undo

Its body is SessionUndoer.undoMove, moved unchanged. The undo cases in cull-session-factory.test.ts still cover it.

## SessionUndoer

In a new file, src/page/session/undo/tests/session-undoer.test.ts, through CullSessionFactory.open.

### undo

```text
step = UndoHistory.findLast
none, or UndoBlocker.isBlocked: nothing
CullStep: SessionCuller.takeBack
AlbumRemoval: SessionAlbumRemover.putBack
PhotoMove: PhotoMoveUndoer.undo
```

```text
the last step is a removal
  puts its photos back in its album
  a second undo before the answer sends nothing
  Immich refuses to put them back
    the next undo takes back the step before it
a removal is answered while a delete is being undone
  the removal is still there to undo
```
