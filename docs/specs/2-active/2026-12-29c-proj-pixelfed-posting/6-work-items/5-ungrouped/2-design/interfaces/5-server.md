---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: The Server

## The Fourth Migration

src/posting/store/posting-schema.ts gains an entry at the end of MIGRATIONS:

```sql
ALTER TABLE post ADD COLUMN title TEXT;
CREATE TABLE album_photo (
  asset_id TEXT PRIMARY KEY,
  position INTEGER NOT NULL, -- from 1, oldest first
  photo TEXT NOT NULL -- Photo, as JSON
);
```

Nothing is filled in. Every post there was has no title, which is right for tags made in Immich.

## What The Page Sends And Is Sent

```typescript
// src/posting/wire/models/grouping.ts
export interface GroupName {
  /** Blank when the user typed a slug alone. */
  title: string
  /** Such as 2026-12/night-market. */
  slug: string
}

export interface GroupingAnswer {
  /** As Immich has it after the change, or as before when the album could not be read. */
  view: PostsView
  postId: number
  /** The photos whose tags changed, which "Undo" sends back. */
  changedIds: readonly string[]
  /** What the user has to know. Null when all went well. */
  problem: string | null
}

// src/posting/wire/models/posts-view.ts
export interface GroupView {
  /** Null when the group shows its name instead. */
  title: string | null // new
}
export interface PostsView {
  /** The photos in no group, oldest first. Empty without limits, as groups is. */
  loosePhotos: readonly Photo[] // new
}
```

Photo (Shared) is in src/shared/wire/models/photo.ts.

```typescript
// src/posting/posts-view/posts-view-reader.ts
export class PostsViewReader {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly stores: GroupStores,
    private readonly pattern: TagPattern,
    private readonly loosePhotos: LoosePhotoReader, // new
  ) {}
}
```

new PostsViewReader: PostServicesFactory.build (Posting), and posts-view-reader.test.ts:51, each with the LoosePhotoReader (Posting, new) they make from the same stores. The file has 89 lines and stays under 120.

## Routes

| Method and path                        | Body                     | Calls                                   |
|----------------------------------------|--------------------------|-----------------------------------------|
| POST /api/posts                        | title, slug and assetIds | GroupChanger.makeGroup                  |
| POST /api/posts/{postId}/photos        | assetIds                 | GroupChanger.addPhotos                  |
| POST /api/posts/{postId}/undo          | assetIds                 | GroupChanger.undoGrouping               |
| POST /api/posts/{postId}/take-out      | assetIds                 | GroupChanger.takeOut                    |
| GET /api/album-photos/{assetId}/{size} | -                        | ImageReader.readImage, for a kept photo |

{size} is thumbnail or preview. An empty assetIds is a BadRequest (Shared), and so is a body without one of its fields. A body can be read once, so POST /api/posts reads its texts from request.clone().

```typescript
// src/posting/server/routes/grouping-routes.ts
export class GroupingRoutes {
  readonly routes: readonly PostingRoute[]
  constructor(private readonly services: PostServices) {}
}

// src/posting/server/routes/album-photo-routes.ts
/** Pictures of any photo of the album, as Immich has them. */
export class AlbumPhotoRoutes {
  readonly routes: readonly PostingRoute[]
  constructor(private readonly services: PostServices) {}
}

// src/posting/server/routes/tagging-problem.ts
export class TaggingProblem {
  /** Null when all went well. refusedNames are file names, in the order of the refusals. */
  static describe(outcome: ImportAfterChange, refusedNames: readonly string[]): string | null
}

// src/posting/server/routes/post-services.ts
export interface PostServices {
  groupChanger: GroupChanger // new
  albumPhotos: AlbumPhotoRepository // new
  imageReader: ImageReader // new
}
```

AlbumPhotoRoutes (Posting, new) answers 404 for a photo the album does not hold, with the message of PostingRefusal.notHere (Posting). It asks Immich for the edited picture when the kept photo is edited. It passes on the headers content-type and cache-control, as PhotoRoutes (Culling) does.

## Wiring

- src/posting/server/index.ts exports GroupingRoutes and AlbumPhotoRoutes, and PostingServerFactory.build (Posting) adds both to its routes.
- PostServicesFactory.buildStores (Posting) also makes the AlbumPhotoRepository (Posting, new).
- PostServicesFactory.buildImmichReaders gives the AlbumReader (Shared) to GroupReader (Posting), and also returns its ImageReader (Shared) and a GroupTagger (Posting, new).
- PostServicesFactory.build makes one AlbumImporter (Posting, new), and gives it to both GroupRefresher (Posting) and GroupChanger (Posting, new). With two, imports could overlap. Building the GroupChanger goes in a private method, to stay within 20 lines.
