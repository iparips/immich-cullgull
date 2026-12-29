---
created: 2026-12-29
updated: 2026-12-29
---

# Build Test Coverage

Coverage is strong: every scenario in the test plan has a test, and the tests run every statement and branch of the classes below. One link between two objects goes unchecked, under AlbumReadersFactory.build.

[y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class. A method with no Gaps line has none.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Factory["AlbumReadersFactory.build [Wiring, new]<br/>Responsibility: build the three album readers"]
    CropFactory["CropServiceFactory.build [Wiring]<br/>Responsibility: build the crop services"]
    Routes["AlbumRoutes, AlbumAddRoutes [Server]<br/>Responsibility: answer the album requests"]
    PageServer["PageServer.handle [Server]<br/>Responsibility: answer every request"]
    PageFiles["PageFileReader.read [Server, new]<br/>Responsibility: give the page for an album address"]
    Static["StaticFiles.read [Shared Server]<br/>Responsibility: read a built file"]
    Copier["DetailsCopier.copy [Server]<br/>Responsibility: give a new photo the original's albums and mark"]
    Maker["LevelledPhotoMaker.make [Server]<br/>Responsibility: make the levelled file"]
    Addable["AddableAlbumReader [Immich, new]<br/>Responsibility: list the albums a user may add to"]
    Others["OtherAlbumsReader [Immich, new]<br/>Responsibility: find each photo's other albums"]
    Whole["WholePictureReader [Immich, new]<br/>Responsibility: read a picture before any crop"]
    Albums["AlbumReader [Shared Immich]<br/>Responsibility: list albums and read their photos"]
    Images["ImageReader [Shared Immich]<br/>Responsibility: read an image"]

    PageServer --> Routes & PageFiles
    PageFiles --> Static
    Routes --> Albums & Addable & Others
    Factory --> Albums & Addable & Others
    CropFactory --> Copier & Maker
    Copier --> Addable
    Maker --> Whole
    Others --> Albums
    Whole --> Images
```

## Album Readers (Immich And Wiring)

### AddableAlbumReader.listAddable And AddableAlbumReader.listAddableOf

```text
mayAddTo(album, userId)
  [y] no user ID: true when any member is an editor
  [y] user ID: true when that member is not a viewer
listAddable()
  [y] the user owns an album, which gives their ID  [y] the user owns none
listAddableOf(photoId, userId)
  [y] keeps own and editable albums, drops viewable ones
```

- addable-album-reader.test.ts: six cases, all from album-reader.test.ts

### OtherAlbumsReader.readOtherAlbums

```text
  [y] leaves out this album and the empty ones  [y] searches the timeline, or an album
  [y] groups the albums by photo
  [y] rejects when one search fails
```

- other-albums-reader.test.ts: six cases, all from album-reader.test.ts

### AlbumReadersFactory.build

```text
  [y] all three readers send through the sender given
  [n] OtherAlbumsReader searches with the searcher given
```

- album-readers-factory.test.ts: one new case, as the test plan sets out

Gaps: the case lists no albums, so the searcher is never called. The factory has only one searcher to pass, so the risk is slight.

## Reading Pictures (Immich And Server)

### WholePictureReader.readWholePicture

```text
  [y] null for a preview
  [y] the original, or an unedited photo
  [y] an edited photo: the ETags differ, match, or are missing
```

- whole-picture-reader.test.ts: the whole block from image-reader.test.ts

### LevelledPhotoMaker.make, DetailsCopier.copy And CropServiceFactory.build

```text
make   [y] a picture  [y] none
copy   [y] joined  [y] there already  [y] refused  [y] gone  [y] other failure  [y] each mark  [y] looked at or not
build  [y] reads through the sender given
```

- levelled-photo-maker.test.ts, details-copier.test.ts, crop-service-factory.test.ts: same cases, on the new readers

## Serving The Page (Server)

### PageFileReader.read And StaticFiles.read

```text
PageFileReader.read  [y] an /album/ address  [y] any other path
StaticFiles.read     [y] /  [y] a known kind  [y] an unlisted kind  [y] no such file  [y] outside the folder
```

- page-file-reader.test.ts: two cases from static-files.test.ts, which keeps five

### PageServer.handle, AlbumRoutes.readOtherAlbums And AlbumAddRoutes.listAddable

```text
handle           [y] a file when no route matches  [y] 404 when there is neither
readOtherAlbums  [y] answers from OtherAlbumsReader
listAddable      [y] answers from AddableAlbumReader, with the recent albums
```

- page-server.test.ts, api-routes.test.ts, album-add-routes.test.ts: same cases
