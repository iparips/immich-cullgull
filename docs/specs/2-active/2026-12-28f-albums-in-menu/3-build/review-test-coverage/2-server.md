---
created: 2026-12-28
updated: 2026-12-28
---

# Immich, Outcomes, Routes And Log

## AlbumReader

### readOtherAlbums

```text
others = albums but the open one
  [y] an empty one -> not searched
  [y] the timeline is open -> searched by its own filter
[y] by photo ID, the ID and name of each album
[y] a photo in no other album -> left out
[y] one search fails -> rejects
```

- album-reader.test.ts: one case for each line, and one for two albums with the same name

Gaps: none.

## AlbumWriter

### removePhotos

```text
[y] DELETE the photo IDs, and return the answers
[y] 403 -> names albumAsset.delete
[y] 400 or 404 -> the album is gone or closed
```

- album-writer.test.ts: the request, and one case for each status

Gaps: none.

## PhotoAnswers

### getChangedIds, getUnchangedIds And countRefusals

```text
[y] success -> changed
[y] the unchanged error -> unchanged
[y] any other -> a refusal, counted by reason
[y] no reason given -> null
```

- photo-answers.test.ts: one case for each method, and one for a duplicate that is a refusal
- album-adder.test.ts: the same through AlbumAdder

Gaps: none.

## AlbumRemover

### remove And putBack

```text
[y] answered -> an outcome, with not_found or duplicate as unchanged
[y] ImmichError with a status -> its message is the failure
[y] ImmichError without one -> thrown on
[y] any other error -> thrown on
```

- album-remover.test.ts: all four for AlbumRemover.remove, and the first two for AlbumRemover.putBack

Gaps: none. Both share the method that throws on.

## AlbumRemovalRoutes

### routes

```text
[y] remove-photos and put-back-photos pass the IDs on, and answer the outcome
[y] a malformed album, the timeline or a malformed photo -> 400
```

- album-removal-routes.test.ts: every case for both paths

Gaps: none.

## AnswerLogger

### log

```text
[y] the answer is not ok -> nothing
[y] a move, an add or weekly picks -> as before
a removal or a put-back
  [y] failure -> error, with the cause
  [y] none -> info, with three counts
```

- page-server-album-changes.test.ts: both paths, answered, refused and malformed
- page-server.test.ts: the lines that moved here from PageServer

Gaps: none.
