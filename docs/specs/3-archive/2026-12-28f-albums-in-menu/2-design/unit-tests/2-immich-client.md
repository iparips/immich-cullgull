---
created: 2026-12-28
updated: 2026-12-28
---

# Immich Client Tests

## AlbumReader

### readOtherAlbums

In src/immich/albums/tests/album-reader.test.ts. The five tests of AlbumReader.readOtherAlbumNames stay, and expect { id, name } in place of each name.

```text
others = every album but the open one that holds photos
search 8 at a time for the photos shared with the open album
return by photo ID: the { id, name } of each album found
```

```text
a photo in two other albums
  lists the ID and name of both
two other albums with the same name
  lists both, told apart by their IDs
```

## AlbumWriter

### removePhotos

In src/immich/albums/tests/album-writer.test.ts.

```text
DELETE /api/albums/{id}/assets with { ids }
on ImmichError 403: same status, names albumAsset.delete
on ImmichError 400 or 404: same status, the album is gone or closed to the user
```

```text
Immich answers for each photo
  returns the answers as they are
Immich answers 403
  throws an ImmichError with status 403 that names albumAsset.delete
Immich answers 400, or 404
  throws an ImmichError with that status that says the album is gone or closed to the user
```

AlbumWriter.addPhotos changes only the name of its type, so its tests stay as they are.
