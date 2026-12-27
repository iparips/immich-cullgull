---
created: 2026-12-28
updated: 2026-12-28
---

# Server Tests

## LastAlbumRepository

In a new file, src/server/album-adds/tests/last-album-repository.test.ts, with a temporary folder as photo-id-repository.test.ts has.

### read

```text
return the file's text, trimmed, or null when it is empty or there is no file
```

```text
no file
  returns null
an empty file
  returns null
a file with an ID and a line break
  returns the ID
a path that is a folder
  throws
```

### write

```text
make the folder, then replace the file's text
```

```text
no folder yet
  makes it, and read returns the ID
an earlier ID
  is replaced
```

## AlbumAdder

In a new file, src/server/album-adds/tests/album-adder.test.ts.

### addToAlbum

```text
additions = AlbumWriter.addPhotos
added = those with success; alreadyIn = error "duplicate"; the rest are counted by reason
if added is not empty: LastAlbumRepository.write, keeping its failure's message
```

```text
some added, one duplicate, two refused with no_permission
  returns the counts, and one refusal with a count of 2
  returns the added and the duplicate as in the album
  saves the album as the last one
every photo a duplicate
  returns no added photo, and does not save the album
a refusal without a reason
  returns it with a reason of null
AlbumWriter.addPhotos throws
  throws the same error, and does not save the album
LastAlbumRepository.write throws
  still returns the counts, with the cause as rememberFailure
```

### addToNewAlbum

```text
album = AlbumWriter.createAlbum
refused = photos asked for - album.photoCount
save as in AlbumAdder.addToAlbum when album.photoCount > 0
```

```text
every photo in the album
  returns the count, no refusals, and the new album's ID
  saves the new album as the last one
one photo fewer than asked for
  returns one refusal of 1 without a reason
  returns every photo as in the album
no photo in the album
  does not save it
AlbumWriter.createAlbum throws
  throws the same error, and does not save anything
```
