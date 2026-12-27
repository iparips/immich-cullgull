---
created: 2026-12-27
updated: 2026-12-27
---

# Immich And Concurrency Coverage

[y] covered directly, [n] not covered, [i] incidental. All tests here are unit tests.

## ConcurrencyLimiter

### run

```text
run(taskFn)
  [y] fewer running than the limit -> start now
  [y] limit reached -> wait, then start in order
  [y] task rejects -> reject, start the next
```

- concurrency-limiter.test.ts: one test per branch

## ImmichRequestSender

### sendJson

```text
sendJson(method, path, body)
  [y] address ends in a slash -> one slash sent
  [y] 204 -> undefined
  [y] ok -> JSON
  [y] 401 -> ImmichError, key rejected
  [y] other status -> ImmichError with status
  [y] no answer -> ImmichError, status null
```

- immich-request-sender.test.ts: one test per branch

Gaps: an answer that is not JSON has no test. It reaches the page as a general 500.

### fetchImage

```text
fetchImage(path, signal)
  [y] ok -> response, body unread
  [y] not ok -> ImmichError
  [y] aborted -> the abort error unchanged
```

- immich-request-sender.test.ts: one test per branch

## AlbumReader

### listAlbums, readPhotos

```text
listAlbums()
  [y] map id, albumName, assetCount
readPhotos(albumId)
  [y] sort by time taken
  [y] same moment -> sort by ID
```

- album-reader.test.ts: three tests

### readOtherAlbumNames

```text
readOtherAlbumNames(albumId)
  [y] skip this album and empty ones
  [y] photo in two others -> both names
  [y] photo in none -> left out
  [y] a search fails -> reject
```

- album-reader.test.ts: four tests

## PickRepository

### readPickedIds, pick, unpick

```text
readPickedIds(albumId)
  [y] no tag, or only a nested one -> []
  [y] tag -> photos with it
pick(photoId) / unpick(photoId)
  [y] success
  [y] already done -> success
  [y] any other error -> ImmichError
  [y] unpick with no tag -> nothing sent
```

- pick-repository.test.ts: ten tests

## AssetSearcher, AssetTrasher And ImageReader

### findPhotos

```text
findPhotos(filter)
  [y] no next cursor -> return the page's photos
  [y] next cursor -> read on, keeping order
  [y] size unknown -> 1 by 1
  [y] video, edited -> flags set
```

- asset-searcher.test.ts: four tests

### isTrashOn, trash, readImage

```text
[y] isTrashOn() -> what Immich reports
[y] trash(photoIds) -> IDs only, never force
[y] readImage(...) edited -> edited=true
[y] readImage(...) unedited -> flag absent
```

- asset-trasher.test.ts and image-reader.test.ts: two tests each
