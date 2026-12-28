---
created: 2026-12-28
updated: 2026-12-28
---

# Taking Out And Putting Back Tests

## SessionAlbumRemover

In src/page/session/albums/tests/session-album-remover.test.ts, and putting-photos-back.test.ts beside it for SessionAlbumRemover.putBack, through CullSessionFactory.open as session-album-adder.test.ts does. "Beach" is another album, and "Holiday" is open.

### remove

```text
blocked or no photos: return none
CullSessionRepository.startAlbum(removing); for the open album, isMoving = true
outcome = PageApi.removeFromAlbum
gone = changed + unchanged
  open album: the grid drops them
  another: CullSessionRepository.applyAlbumChange, out
changed photos: add an AlbumRemoval to the history
report; return the changed IDs
on an error: say the photos could not be taken out, return none
at the end: CullSessionRepository.finishAlbum; for the open album, isMoving = false
```

```text
photos in Beach
  while the request is under way
    holds Beach as removing, and leaves the cards and the history as they were
    ignores another change to Beach
    takes photos out of another album
  once answered
    drops Beach for those that came out and those that had left, adds the removal, and returns those that came out
    leaves the grid, the marks and the groups alone
  Immich refuses some
    drops Beach for the others alone, and the removal holds only those
  Immich refuses the whole request, or does not answer
    leaves the cards and the history as they were, says why, returns none, and frees Beach
  all had already left
    drops Beach, and adds no removal
photos in Holiday
  sets isMoving while under way, and drops the photos and their marks from the grid once answered
  names Holiday on no card
  does nothing while photos move, or while marks are being saved
two albums answered one after the other
  keeps both messages
```

### putBack

```text
blocked or no photos: nothing
CullSessionRepository.startAlbum(adding); for the open album, isMoving = true
outcome = PageApi.putBackInAlbum
  another album: CullSessionRepository.applyAlbumChange, in, for changed + unchanged
  history drops every photo asked for from the album's removals
  report
on an error: say the photos could not be put back, and keep the history
open album: AlbumReloader.reload, whatever the answer
at the end: CullSessionRepository.finishAlbum; for the open album, isMoving = false
```

```text
photos taken out of Beach
  names Beach on their cards again, and takes the removal off the history
  Immich refuses some, or the whole request
    names Beach only for those now in it, takes the removal off the history, and says why
  Immich does not answer
    keeps the removal in the history, and says so
photos taken out of Holiday
  reads the album again, so that they return with their marks
  reads the album again when Immich does not answer
  names Holiday on no card
```

## SessionAlbumAdder

### addToAlbum

In src/page/session/albums/tests/session-album-adder.test.ts, moved.

```text
the album has a change under way
  sends nothing
an add is under way
  holds the album as adding, and frees it after an answer or an error
the photos were taken out of the album before
  takes those now in it off the removal in the history
```

## CullSessionRepository

### setOtherAlbums, applyAlbumChange, startAlbum And finishAlbum

Tested through SessionAlbumRemover and SessionAlbumAdder, as CullSessionRepository.setOtherAlbumNames is today.
