---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: Reading and Keeping the Album

## Reading Immich

```typescript
// src/posting/immich/models/album-groups.ts
export class AlbumGroups {
  constructor(
    readonly groups: readonly FoundGroup[],
    readonly strayTags: readonly StrayTag[],
    /** Every photo of the album, oldest first. No video. */
    readonly photos: readonly Photo[], // new
  ) {}
}

// src/posting/immich/album-sorter.ts
export class AlbumSorter {
  sort(photos: readonly Photo[]): AlbumGroups // gains photos, which it passes on
}

// src/posting/immich/group-reader.ts
export class GroupReader {
  constructor(
    private readonly tagReader: PostTagReader,
    private readonly searcher: AssetSearcher,
    private readonly pattern: TagPattern,
    private readonly albums: AlbumReader, // new
  ) {}
}
```

GroupReader.readGroups (Posting) reads the album's photos after the tags' searches. It leaves out each Photo whose isVideo is true.

- new GroupReader: PostServicesFactory.buildImmichReaders (Posting) has the AlbumReader (Shared) already. Two places in group-reader.test.ts build one over the same searcher.
- new AlbumGroups: AlbumSorter.sort, and three places in group-refresher.test.ts, which pass an empty list.

src/posting/immich/group-tagger.ts, which src/posting/immich/index.ts exports:

```typescript
/** Changes the tags of groups, each known by its full name. */
export class GroupTagger {
  constructor(
    private readonly tagReader: PostTagReader,
    private readonly photoTagger: PhotoTagger,
  ) {}

  /** Makes the tag when there is none. */
  async tag(tagName: string, assetIds: readonly string[]): Promise<TagChange>
  /** That tag alone. Nothing changes when Immich no longer has it. */
  async untag(tagName: string, assetIds: readonly string[]): Promise<TagChange>
  /** That tag and every one below it, one after the other. */
  async untagWithTagsBelow(tagName: string, assetIds: readonly string[]): Promise<TagChange>
}
```

## Keeping The Album

```typescript
// src/posting/groups/album-photo-repository.ts
/** Every photo of the album at the last read, kept in the database. */
export class AlbumPhotoRepository {
  constructor(private readonly database: SqlDatabase) {}

  /** Replaces those kept before, in one transaction. */
  save(photos: readonly Photo[]): void
  /** Oldest first. */
  listPhotos(): Photo[]
  /** Null when the album did not hold it. */
  findPhoto(assetId: string): Photo | null
}

// src/posting/groups/loose-photo-reader.ts
/** Which photos of the album are in no group. */
export class LoosePhotoReader {
  constructor(
    private readonly posts: PostRepository,
    private readonly albumPhotos: AlbumPhotoRepository,
  ) {}

  /** Oldest first. */
  listPhotos(): Photo[]
}

// src/posting/groups/post-repository.ts
export class PostRepository {
  /** Keeps the post that had the tag before, and its text. Returns the post's ID. */
  savePost(tagName: string, title: string | null): number // new
}

// src/posting/groups/models/post.ts
export interface Post {
  /** Null for a group made in Immich, or with no title typed. */
  readonly title: string | null // new
}
```

GroupStores (Posting) moves from group-refresher.ts to src/posting/groups/models/group-stores.ts, and gains albumPhotos: AlbumPhotoRepository. src/posting/groups/index.ts exports it from there, so its three importers stay as they are.
