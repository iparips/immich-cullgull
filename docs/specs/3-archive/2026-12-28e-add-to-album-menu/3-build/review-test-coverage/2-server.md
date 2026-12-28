---
created: 2026-12-28
updated: 2026-12-28
---

# Server And Immich Client

## AlbumReader.listAddable

```text
listAddable()
  asks for the owned and the shared albums
  the user's ID
    [y] an owned album -> its owner's
    [y] none -> null
  each shared album
    [y] with an ID -> kept unless the user's role is viewer
    [y] without -> kept when any member is an editor
```

- album-reader.test.ts: five cases under listAddable, one for each branch and one for an owned album with a viewer

Gaps: none.

## AlbumWriter

```text
addPhotos(albumId, photoIds)
  [y] answered -> the answers as they are
  [y] 403, 400 or 404 -> the same status, with words the user can act on
  [y] another status -> the same error
  [y] an error not from Immich -> the same error
createAlbum(name, photoIds)
  [y] answered -> the ID and the photo count
  [y] 403 -> names album.create
  [y] another status -> the same error
```

- album-writer.test.ts: one case for each line

Gaps: none.

## AlbumAdder

```text
addToAlbum(albumId, photoIds)
  [y] counts the added, the duplicates and each reason for a refusal
  [y] a refusal without a reason -> null
  [y] the add fails -> the same error, and nothing remembered
addToNewAlbum(name, photoIds)
  [y] every photo in it -> no refusals
  [y] fewer -> one refusal without a reason
  [y] it fails -> the same error, and nothing remembered
rememberAlbum(albumId, addedCount)
  [y] none added -> not written
  [y] written -> null
  [y] writing fails -> the cause
```

- album-adder.test.ts: nine cases, through addToAlbum and addToNewAlbum

Gaps: none.

## LastAlbumRepository

```text
read()
  [y] no file, or an empty one -> null
  [y] a file -> its text, trimmed
  [y] it cannot be read -> throws
write(albumId)
  [y] makes the folder, and replaces the text
```

- last-album-repository.test.ts: six cases, with a temporary folder

Gaps: none.

## AlbumAddRoutes

```text
[y] GET addable-albums -> the albums and the last album's ID
[y] POST photos to an album -> the outcome
[y] POST a new album -> the outcome, with the name trimmed
[y] the timeline, or a malformed ID -> 400
[y] a name that is blank, missing or not text -> 400
```

- album-add-routes.test.ts: through ApiRoutes.handle, with GET /api/albums shown to be unchanged

Gaps: none.

## PageServer.answer And PageServer.logAdd

```text
[y] a POST to either path, answered with success -> logs the counts
  [y] the album was not remembered -> warns as well
[y] answered with 400 -> no counts
[y] GET /api/albums -> nothing
```

- page-server.test.ts: cases under "when adding photos to an album"

Gaps: none.
