---
created: 2026-12-28
updated: 2026-12-28
---

# Requests, Changes To Albums And Undo

## PageApi

```text
[y] readOtherAlbums, removeFromAlbum and putBackInAlbum send their request and return the answer
```

- page-api.test.ts: one case for each

Gaps: none.

## SessionAlbumRemover

### remove

```text
[y] no photos, or blocked -> none
[y] hold the album, and for the open one set isMoving
answered
  [y] the open album -> the photos leave the grid
  [y] another -> the cards drop it
  [y] some came out -> an AlbumRemoval, open or not
  [y] none came out -> no AlbumRemoval
[y] no answer -> says so, and changes nothing
[y] free the album, and no other
```

- session-album-remover.test.ts: one case or assertion for each line

### putBack

```text
[y] no photos, or blocked -> nothing
answered
  [y] another album -> named on the cards again
  [y] the open album -> named on none
  [y] refused or not -> the photos leave the history
[y] no answer -> the history stays
[y] the open album -> read again, whatever the answer
```

- putting-photos-back.test.ts: one case for each line but the block, which is in session-album-remover.test.ts

Gaps: none.

## SessionAlbumAdder.addToAlbum

```text
[y] blocked -> nothing
[y] hold the album, then free it after an answer or an error
[y] photos now in it leave its removals
```

- session-album-adder.test.ts: one case for each

Gaps: none.

## AlbumChange.applyTo, AlbumChangeBlocker.isBlocked And AlbumRemoval.without

```text
[y] in: added last, or the same list when there already
[y] out: taken off, or the same list when not there
[y] the album has a change under way -> blocked
[y] the open album, and photos move or marks are unsaved -> blocked
[y] some photos left, or none -> null
```

- album-change.test.ts, album-change-blocker.test.ts and album-removal.test.ts: one case for each

Gaps: none.

## CullSessionRepository And SessionOpener

```text
[i] setOtherAlbums applies the changes made before
[i] applyAlbumChange: read -> at once, not yet -> kept
[i] startAlbum and finishAlbum leave other albums held
[i] the read fails -> hasOtherAlbumsFailed
```

- session-album-adder.test.ts, session-album-remover.test.ts and use-cull-session.test.ts

Gaps: none.

## AlbumRemovalReport And PhotoRefusals

```text
[y] the whole request refused -> why
[y] some or none changed, some unchanged, each refusal
```

- album-removal-report.test.ts and album-add-report.test.ts: one case for each

Gaps: none.

## SessionUndoer, UndoBlocker And UndoHistory

```text
SessionUndoer.undo
  [y] blocked -> nothing
  [y] a cull, a removal or a move -> its own way back
UndoBlocker.isBlocked
  [y] photos move -> every step
  [y] a removal -> as AlbumChangeBlocker says
  [y] marks are unsaved -> a move, but not a cull
UndoHistory
  [y] dropFrom keeps the removals made since
  [y] dropRemoved: some photos left, none left, another album
```

- session-undoer.test.ts, undo-blocker.test.ts and undo-history.test.ts
- cull-session-factory.test.ts: the undo of a move, through PhotoMoveUndoer

Gaps: none.
