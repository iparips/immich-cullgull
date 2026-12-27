---
created: 2026-12-28
updated: 2026-12-28
---

# Immich Client Tests

## AlbumReader

### listAddable

In src/immich/albums/tests/album-reader.test.ts.

```text
owned = GET /api/albums?isOwned=true
shared = GET /api/albums?isOwned=false
userId = the owner of the first owned album, or null
return owned + shared the user may add to
  with a userId: the user's role is not viewer
  without: some member who is not the owner is not a viewer
```

```text
albums of both kinds
  returns each with its name, photo count, created and updated dates
  asks for the owned and the shared separately
an owned album whose other member is a viewer
  is returned
a shared album where the user is an editor and another member a viewer
  is returned
a shared album where the user is a viewer and another member an editor listed first
  is left out
no owned album
  returns a shared one with an editor
  leaves out a shared one with only viewers
```

## AlbumWriter

In a new file, src/immich/albums/tests/album-writer.test.ts.

### addPhotos

```text
PUT /api/albums/{id}/assets with { ids }
on ImmichError 403: same status, "The API key lacks albumAsset.create."
on ImmichError 400 or 404: same status, "The album is gone from Immich, or you may no longer add to it."
```

```text
Immich answers for each photo
  returns the answers as they are
Immich answers 403
  throws an ImmichError with status 403 that names albumAsset.create
Immich answers 400, or 404
  throws an ImmichError with that status that says the album is gone or closed to the user
Immich answers 500
  throws the same error
ImmichRequestSender.sendJson throws an error that is not an ImmichError
  throws the same error
```

### createAlbum

```text
POST /api/albums with { albumName, assetIds }
on ImmichError 403: same status, "The API key lacks album.create."
```

```text
Immich makes the album
  sends the name and the photos in one request
  returns its ID and photo count
Immich answers 403
  throws an ImmichError with status 403 that names album.create
Immich answers 400
  throws the same error
```
