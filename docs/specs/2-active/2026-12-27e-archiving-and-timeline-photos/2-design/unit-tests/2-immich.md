---
created: 2026-12-27
updated: 2026-12-27
---

# Immich Tests

## ScopeFilter

### build

Tests land in album-reader.test.ts, tag-repository.test.ts and favourite-reader.test.ts in src/immich/tests/, through the filters they already expect.

```text
timeline: visibility is timeline
an album: albumIds has the album, and visibility is timeline
```

```text
an album
  AlbumReader.readPhotos asks for its timeline photos alone
  TagRepository.readTaggedIds asks for its tagged timeline photos alone
  FavouriteReader.readFavouriteIds asks for its favourite timeline photos alone
  AlbumReader.readOtherAlbumNames searches as before, with no visibility
```

## TagRepository

Tests land in src/immich/tests/tag-repository.test.ts.

### tag

```text
create the tag or find it, PUT every ID to it
throw at an answer that is neither a success nor "duplicate"
```

```text
two photos, neither tagged
  sends both IDs in one call
two photos, the first tagged already
  succeeds
two photos, the second refused with no_permission
  throws ImmichError naming the tag and the reason
```

### untag

```text
find the tag, or do nothing
DELETE every ID from it, throw at an answer that is neither a success nor "not_found"
```

```text
the tag does not exist
  sends no delete
two photos, the first not tagged
  sends both IDs in one call, and succeeds
two photos, the second refused with no_permission
  throws ImmichError naming the tag and the reason
```

## ArchiveRepository

Tests land in src/immich/tests/archive-repository.test.ts.

### archive

```text
PATCH /api/assets with the IDs and visibility archive
```

```text
two photos
  sends one call holding both IDs
```

### unarchive

```text
PATCH /api/assets with the IDs and visibility timeline
```

```text
two photos
  sends one call holding both IDs, and reads neither first
```
