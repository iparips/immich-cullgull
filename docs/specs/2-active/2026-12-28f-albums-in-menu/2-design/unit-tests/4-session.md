---
created: 2026-12-28
updated: 2026-12-28
---

# Session Tests

## PageApi

### readOtherAlbums, removeFromAlbum And putBackInAlbum

In src/page-api/tests/page-api.test.ts.

```text
the albums are read
  returns the albums by photo from readOtherAlbums
photos are taken out, or put back
  posts the photo IDs to the album's path, and returns the outcome
```

## AlbumChange

In src/page/session/albums/tests/album-change.test.ts, in place of added-albums.test.ts.

### applyTo

```text
for each photo of the change whose list does not match isIn
  isIn: the list with the album at the end
  else: the list without the album
every other photo keeps its very same list
```

```text
photos now in the album
  adds it after the others, and to a photo that had none
  keeps the same list for a photo already in it
  adds it beside another album with the same name
photos now out of the album
  takes it off, and keeps the others
  keeps the same list for a photo that was not in it
a photo not in the change
  keeps the same list
```

## AlbumChangeBlocker

In src/page/session/albums/tests/album-change-blocker.test.ts.

### isBlocked

```text
changingAlbums has the album
or isOpenAlbum and (isMoving or hasUnsavedMarks)
```

```text
a change to the same album is under way
  blocks it
a change to another album is under way
  does not block it
photos move, or marks are being saved
  blocks the open album
  does not block another album
```

## SessionOpener

### open

In src/page/hooks/tests/use-cull-session.test.ts.

```text
the other albums cannot be read
  leaves otherAlbums null, and hasOtherAlbumsFailed true
```

## AlbumRemovalReport

In src/page/session/albums/tests/album-removal-report.test.ts.

### describeRemoval And describePutBack

```text
failure: "Immich refused to take 3 photos out of "Beach"." or "... to put 3 photos back in "Beach"." + failure
else: the count changed, or nothing + the count unchanged + each refusal
```

```text
a removal of every photo
  reads: 3 photos taken out of "Beach".
some had already left
  reads: 2 photos taken out of "Beach". 1 photo had already left it.
Immich refused two for no_permission
  reads: 1 photo taken out of "Beach". Immich refused 2 photos, which are not yours to take out.
none came out
  reads: Nothing was taken out of "Beach". 1 photo had already left it.
the whole removal was refused
  reads: Immich refused to take 3 photos out of "Beach". The API key lacks albumAsset.delete.
a put-back of every photo
  reads: 3 photos put back in "Beach".
some were in it already
  reads: 2 photos put back in "Beach". 1 photo already in it.
Immich refused one put-back for no_permission
  reads: Nothing was put back in "Beach". Immich refused 1 photo, which is gone or not yours to share.
the whole put-back was refused
  reads: Immich refused to put 3 photos back in "Beach". The API key lacks albumAsset.create.
```

PhotoRefusals.describe has no tests of its own: album-add-report.test.ts covers its branches, and stays as it is.
