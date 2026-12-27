---
created: 2026-12-27
updated: 2026-12-27
---

# Immich Request Tests

## ImmichRequestSender

### sendJson

Test file: src/immich/tests/immich-request-sender.test.ts

```text
fetchFn(serverUrl + path) with x-api-key and a JSON body
not ok -> ImmichError(status); 204 -> undefined; else JSON
```

```text
Immich answers 200
  returns the JSON, having sent the key and body
server address ends in a slash
  sends one slash before the path
Immich answers 204
  returns undefined
Immich answers 401
  throws ImmichError saying the API key was rejected
Immich answers another error
  throws ImmichError with its status
Immich cannot be reached
  throws ImmichError with status null, naming the address and not the key
```

### fetchImage

Test file: src/immich/tests/immich-request-sender.test.ts

```text
fetchFn with the key and signal, following redirects
not ok -> ImmichError
```

```text
Immich answers 200
  returns the response with its body unread
Immich answers 404
  throws ImmichError
the signal aborts
  passes the abort error on unchanged
```

## AssetSearcher

### findPhotos

Test file: src/immich/tests/asset-searcher.test.ts

```text
repeat POST /api/search/metadata with filter + trashedAt eq null, size 1000
until nextCursor is null; map each item to a Photo
```

```text
one page
  returns its photos, having asked for untrashed ones only
several pages
  sends each cursor on and returns every page's photos in order
a video and an edited photo
  sets isVideo and isEdited
a photo whose size Immich does not know
  gives it a square shape
```

## AssetTrasher

### isTrashOn

Test file: src/immich/tests/asset-trasher.test.ts

```text
GET /api/server/features -> trash
```

```text
returns what Immich reports
```

### trash

Test file: src/immich/tests/asset-trasher.test.ts

```text
DELETE /api/assets { ids }
```

```text
sends the IDs and never sends force
```

## ImageReader

### readImage

Test file: src/immich/tests/image-reader.test.ts

```text
size full-size -> fullsize; edited=true only when isEdited
```

```text
full size of an unedited photo
  asks for fullsize without edited
full size of an edited photo
  asks for fullsize with edited=true
```
