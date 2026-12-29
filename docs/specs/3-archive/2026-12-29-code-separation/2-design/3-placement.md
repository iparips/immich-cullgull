---
created: 2026-12-29
updated: 2026-12-29
---

# Placement: Where Each Mixed File Goes

A test moves with the class it tests. A file marked (new) comes from a class split.

## src/immich

| File                                             | Side                            |
|--------------------------------------------------|---------------------------------|
| immich-request-sender.ts, immich-error.ts        | shared                          |
| asset-searcher.ts, scope-filter.ts               | shared                          |
| tag-repository.ts, image-reader.ts               | shared                          |
| albums/album-reader.ts                           | shared                          |
| assets/photo-builder.ts                          | shared                          |
| tests/fakes.ts                                   | shared/testUtils/fake-immich.ts |
| asset-trasher.ts, archive-repository.ts          | culling                         |
| favourite-repository.ts                          | culling                         |
| whole-picture-reader.ts (new)                    | culling                         |
| albums/album-writer.ts                           | culling                         |
| albums/addable-album-reader.ts (new)             | culling                         |
| albums/other-albums-reader.ts (new)              | culling                         |
| assets/asset-reader.ts, assets/asset-uploader.ts | culling                         |
| assets/edit-repository.ts                        | culling                         |
| models/asset-details.ts                          | culling                         |
| index.ts                                         | one on each side                |

The fakes leave the tests folder because tests on both sides use them, and ESLint refuses an import into another package's tests. testUtils is the one folder tests may import by path.

## src/wire

| File under models                                                     | Side    |
|-----------------------------------------------------------------------|---------|
| album-summary.ts, fetch-fn.ts, image-size.ts, photo.ts, timeline.ts   | shared  |
| album-contents.ts, move-outcome.ts, move-requests.ts, other-albums.ts | culling |
| photo-mark.ts, weekly-picks.ts                                        | culling |
| album-adds and crops, whole folders                                   | culling |

## src/server

| File                                                 | Side             |
|------------------------------------------------------|------------------|
| static-files.ts, logger.ts                           | shared           |
| page-file-reader.ts (new)                            | culling          |
| index.ts                                             | one on each side |
| Every other file and folder, tests/fakes.ts included | culling          |

## src/testUtils

| File                         | Side    |
|------------------------------|---------|
| a-photo.ts, reset-browser.ts | shared  |
| Every other file             | culling |

The test runner loads reset-browser.ts before every test file on both sides, so it is shared.

## Shared Indexes

Each side's index exports only its own files. Culling code that imports a moved file by its path today, such as AlbumWriter (Immich) importing immich-error, imports the shared index instead.

```typescript
// src/shared/immich/index.ts
export { AlbumReader } from './albums/album-reader'
export { type FoundAsset, PhotoBuilder } from './assets/photo-builder'
export { type AssetFilter, AssetSearcher } from './asset-searcher'
export { ImageReader } from './image-reader'
export { ImmichError } from './immich-error'
export { ImmichRequestSender } from './immich-request-sender'
export { ScopeFilter } from './scope-filter'
export { TagRepository } from './tag-repository'
```

```typescript
// src/shared/server/index.ts
export type { Logger } from './logger'
export { StaticFiles } from './static-files'
```

FoundAsset, PhotoBuilder, AssetFilter and ScopeFilter (Immich) are new to an index. AssetReader, OtherAlbumsReader, ArchiveRepository and FavouriteRepository (Immich) need them from the culling side.
