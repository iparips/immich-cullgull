---
created: 2026-12-29
updated: 2026-12-29
---

# Interfaces: The Classes That Split

Method names and bodies stay as they are. Each new class is exported from its package's index. Paths here are today's, since the splits come before the move. A body changes only where it named its old class or called a method that left.

## AlbumReader (Immich) Becomes Three

AlbumReader keeps its constructor, AlbumReader.listAlbums and AlbumReader.readPhotos. ImageReader (Immich), below, keeps its constructor and ImageReader.readImage.

```typescript
// src/immich/albums/addable-album-reader.ts (new): the albums the user may add to
export class AddableAlbumReader {
  constructor(private readonly sender: ImmichRequestSender) {}
  async listAddable(): Promise<AddableAlbum[]> {}
  async listAddableOf(photoId: string, userId: string): Promise<NamedAlbum[]> {}
}
```

```typescript
// src/immich/albums/other-albums-reader.ts (new): which other albums each photo is in
export class OtherAlbumsReader {
  constructor(private readonly albumReader: AlbumReader, private readonly searcher: AssetSearcher) {}
  async readOtherAlbums(albumId: string): Promise<OtherAlbumsByPhoto> {}
}
```

The two leaving parts share no collaborator, so they are two classes. album-reader.ts and addable-album-reader.ts each declare a private FoundAlbum, with only the fields that file reads. The first loses updatedAt and albumUsers.

### The Factory For The Album Readers

Building three readers in src/main.ts takes that file past ESLint's 120 lines, so src/wiring builds them.

```typescript
// src/wiring/album-readers-factory.ts (new)
export interface AlbumReaders {
  albumReader: AlbumReader
  addableAlbumReader: AddableAlbumReader
  otherAlbumsReader: OtherAlbumsReader
}

export class AlbumReadersFactory {
  static build(sender: ImmichRequestSender, searcher: AssetSearcher): AlbumReaders {}
}
```

## ImageReader (Immich) Becomes Two

```typescript
// src/immich/whole-picture-reader.ts (new): the picture before any crop
export class WholePictureReader {
  constructor(private readonly imageReader: ImageReader) {}
  async readWholePicture(photoId: string, isEdited: boolean): Promise<ArrayBuffer | null> {}
}
```

## StaticFiles (Server) Loses The /album/ Rule

StaticFiles.read keeps its signature, and gives index.html for / alone. Its comment becomes "index.html for /, or null when there is no such file."

```typescript
// src/server/page-file-reader.ts (new): asks for / when the path starts with /album/
export class PageFileReader {
  constructor(private readonly files: StaticFiles) {}
  /** The page for / and the address of any view, or null when there is no such file. */
  read(path: string): Promise<Response | null> {}
}
```

## Existing Types That Change

```typescript
// src/server/routes/route.ts
interface ApiServices {
  addableAlbumReader: AddableAlbumReader // new
  otherAlbumsReader: OtherAlbumsReader // new
}

// src/wiring/crop-service-factory.ts
interface CropServices {
  addableAlbumReader: AddableAlbumReader // replaces albumReader
}

// src/server/crops/replacing/details-copier.ts
class DetailsCopier {
  // was albumReader: AlbumReader; the other three parameters stay
  constructor(addableAlbumReader: AddableAlbumReader, ...) {}
}

// src/server/crops/replacing/levelled-photo-maker.ts
class LevelledPhotoMaker {
  constructor(wholePictureReader: WholePictureReader) {} // was imageReader: ImageReader
}

// src/server/page-server.ts
class PageServer {
  constructor(guard: RequestGuard, routes: ApiRoutes, files: PageFileReader, logger: Logger) {} // files was StaticFiles
}
```

AlbumRoutes.readOtherAlbums (Server) calls services.otherAlbumsReader, and AlbumAddRoutes.listAddable (Server) calls services.addableAlbumReader.

## Every Construction Site

| Built                                 | Where                                            | New argument from                                    |
|---------------------------------------|--------------------------------------------------|------------------------------------------------------|
| AlbumReader and the two split from it | src/main.ts:89                                   | AlbumReadersFactory.build(sender, searcher)          |
| ApiRoutes                             | src/main.ts:95                                   | Those three readers, spread in through shared        |
| CropServices                          | src/main.ts:94, 100                              | The same shared object                               |
| CropServices                          | src/server/tests/fakes.ts:104                    | addableAlbumReader from buildServices                |
| CropServices                          | src/wiring/tests/crop-service-factory.test.ts:15 | new AddableAlbumReader(sender)                       |
| LevelledPhotoMaker                    | src/wiring/crop-service-factory.ts:52            | new WholePictureReader(new ImageReader(sender))      |
| DetailsCopier                         | src/wiring/crop-service-factory.ts:54            | services.addableAlbumReader                          |
| PageServer                            | src/main.ts:108                                  | new PageFileReader(new StaticFiles(the dist folder)) |

[unit-tests/1-index.md](unit-tests/1-index.md) lists the other test sites.
