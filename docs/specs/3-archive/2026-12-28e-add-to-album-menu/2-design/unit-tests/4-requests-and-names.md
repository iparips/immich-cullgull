---
created: 2026-12-28
updated: 2026-12-28
---

# Request And Name Tests

## PageApi

In src/page-api/tests/page-api.test.ts.

### listAddableAlbums

```text
GET /api/addable-albums
```

```text
returns the albums and the last album's ID
```

### addToAlbum

```text
POST /api/albums/{id}/photos with { photoIds }
```

```text
sends the photos, and returns the outcome
```

### addToNewAlbum

```text
POST /api/albums with { name, photoIds }
```

```text
sends the name and the photos, and returns the outcome
```

## AddedAlbums

In a new file, src/page/session/tests/added-albums.test.ts.

### add

```text
return a copy with one more add
```

```text
an add to an AddedAlbums
  leaves the first one as it was
```

### mergeInto

```text
for each add, for each photo: append the name unless the photo has it
```

```text
a photo with other names
  gains the name after them
a photo with no names yet
  gains its first
a photo that has the name already
  is unchanged
a photo in none of the adds
  keeps the same array
two adds of one photo
  gains both names, in order
```
