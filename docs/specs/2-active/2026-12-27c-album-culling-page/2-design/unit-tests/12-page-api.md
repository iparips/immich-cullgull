---
created: 2026-12-27
updated: 2026-12-27
---

# Page API Tests

## PageApi

### listAlbums

Test file: src/page-api/tests/page-api.test.ts

```text
GET /api/albums, return its JSON; not ok -> Error(message)
```

```text
returns the albums
the server answers an error
  throws with the server's message, as every method here does
```

### readAlbum

Test file: src/page-api/tests/page-api.test.ts

```text
GET /api/albums/:id
```

```text
returns the album's contents
```

### readOtherAlbumNames

Test file: src/page-api/tests/page-api.test.ts

```text
GET /api/albums/:id/other-albums
```

```text
returns the names by photo
```

### setPicked

Test file: src/page-api/tests/page-api.test.ts

```text
isPicked ? PUT : DELETE
```

```text
picking
  sends PUT
unpicking
  sends DELETE
```

### markLookedAt

Test file: src/page-api/tests/page-api.test.ts

```text
POST the IDs
```

```text
sends the IDs
```

### trash

Test file: src/page-api/tests/page-api.test.ts

```text
POST the TrashRequest
```

```text
sends photos and keepers, and returns the outcome
```

### downloadFullSize

Test file: src/page-api/tests/page-api.test.ts

```text
GET with the signal, return the Blob
```

```text
returns the file
the signal aborts
  rejects with the abort error
```

### getImageUrl

Test file: src/page-api/tests/page-api.test.ts

```text
route for the photo and size, ?edited=1 when edited
```

```text
unedited photo
  has no edited flag
edited photo
  has it
```
