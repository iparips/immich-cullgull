---
created: 2026-12-29
updated: 2026-12-29
---

# Unit Tests: Changed Methods

StaticFiles.read loses cases. Every other method here keeps its cases, and only the objects its test builds change.

## Serving Files And Answers (Server)

### StaticFiles.read

Tests: src/server/tests/static-files.test.ts. Two cases leave for PageFileReader (Server, new), and five stay.

```text
serve index.html for /, otherwise the file at the path
null when the path leaves the folder or there is no such file
```

```text
returns index.html for the root path
returns a built script with a JavaScript content type
returns a file of an unlisted kind as plain bytes
returns null when there is no such file
returns null when the path climbs out of the folder
```

### PageServer.handle

Tests: page-server.test.ts, page-server-crops.test.ts and page-server-album-changes.test.ts in src/server/tests. Each wraps its StaticFiles (Server) in a PageFileReader.

```text
when no route matches, answer with PageFileReader.read(path), or 404
```

```text
returns the file when no route matches but a file exists
answers 404 when there is neither
every other case: unchanged
```

### AlbumRoutes.readOtherAlbums

Tests: src/server/routes/tests/api-routes.test.ts, unchanged. The fakes supply the new reader.

```text
answer with OtherAlbumsReader.readOtherAlbums(the checked album ID)
```

```text
returns the other albums by photo
```

### AlbumAddRoutes.listAddable

Tests: src/server/routes/tests/album-add-routes.test.ts, unchanged. The fakes supply the new reader.

```text
answer with AddableAlbumReader.listAddable() and the recent album IDs
```

```text
every case: unchanged
```

## Cropping (Server And Wiring)

### DetailsCopier.copy

Tests: src/server/crops/replacing/tests/details-copier.test.ts. It passes fake.addableAlbumReader.

```text
join each album from AddableAlbumReader.listAddableOf(photo, owner), then copy the mark
```

```text
joins every album the user may add to, and returns them
every other case: unchanged
```

### LevelledPhotoMaker.make

Tests: src/server/crops/replacing/tests/levelled-photo-maker.test.ts. It passes fake.wholePictureReader.

```text
picture = WholePictureReader.readWholePicture; refuse the crop when it is null
```

```text
returns the file made of the whole picture, without this page's tags
names the setting, and makes no file, when Immich has no full-size picture
```

### CropServiceFactory.build

Tests: src/wiring/tests/crop-service-factory.test.ts. It builds an AddableAlbumReader in place of the AlbumReader (Immich).

```text
builds a service that reads a photo through the sender given
```
