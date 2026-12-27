---
created: 2026-12-27
updated: 2026-12-27
---

# Album And Pick Tests

## AlbumReader

### listAlbums

Test file: src/immich/tests/album-reader.test.ts

```text
GET /api/albums -> id, name, photoCount
```

```text
returns each album with its photo count
```

### readPhotos

Test file: src/immich/tests/album-reader.test.ts

```text
AssetSearcher.findPhotos(any [albumId]) sorted by takenAt, then id
```

```text
returns photos oldest first
two photos taken at the same moment
  orders them by ID
```

### readOtherAlbumNames

Test file: src/immich/tests/album-reader.test.ts

```text
for each other album with photos, 8 at once:
  AssetSearcher.findPhotos(all [albumId, other.id]) -> add other.name to each
```

```text
a photo in two other albums
  lists both names
a photo in no other album
  leaves it out
another album is empty
  does not search it
one search fails
  rejects, so no name is silently missing
```

## PickRepository

### readPickedIds

Test file: src/immich/tests/pick-repository.test.ts

```text
tag = GET /api/tags where value is "pick"
none -> []; else AssetSearcher.findPhotos with tagIds any [tag]
```

```text
no pick tag exists
  returns no picks and creates no tag
only a nested tag such as "x/pick" exists
  returns no picks
pick tag exists
  returns the album's photos with it
```

### pick

Test file: src/immich/tests/pick-repository.test.ts

```text
tag = PUT /api/tags ["pick"]
PUT /api/tags/:id/assets -> read the result for the photo
```

```text
photo not yet picked
  tags it with the ID just returned
photo already picked
  succeeds
Immich reports no permission for the photo
  throws ImmichError
```

### unpick

Test file: src/immich/tests/pick-repository.test.ts

```text
no tag -> done; else DELETE /api/tags/:id/assets
```

```text
photo is picked
  removes the tag from it
photo is not picked
  succeeds
no pick tag exists
  sends no delete
Immich reports no permission for the photo
  throws ImmichError
```
