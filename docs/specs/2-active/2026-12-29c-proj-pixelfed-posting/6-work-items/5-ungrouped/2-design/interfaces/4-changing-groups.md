---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: Changing Groups

## Reading The Album Again

```typescript
// src/posting/groups/models/import-after-change.ts
export class ImportAfterChange {
  constructor(
    /** Empty when Immich failed, since nobody knows what changed. */
    readonly tagChange: TagChange,
    /** Null when Immich answered. */
    readonly failure: ImmichError | null,
    readonly isAlbumRead: boolean,
  ) {}
}

// src/posting/groups/album-importer.ts
/** Reads the album from Immich and saves it, one import at a time. */
export class AlbumImporter {
  constructor(
    private readonly reader: GroupReader,
    private readonly stores: GroupStores,
    private readonly nowFn: () => number,
  ) {}

  /** Chooses the album, once Immich has been read. */
  importAlbum(album: NamedAlbum): Promise<AlbumGroups>
  /** Throws PostingRefusal when no album is chosen. */
  importChosen(): Promise<AlbumGroups>
  /** Reads the album even when the change failed. Passes on any error that is not Immich's. */
  importAfter(changeFn: () => Promise<TagChange>): Promise<ImportAfterChange>
}

// src/posting/groups/group-refresher.ts
export class GroupRefresher {
  constructor( // was reader, limits, stores, nowFn
    private readonly importer: AlbumImporter,
    private readonly limits: LimitsRefresher,
  ) {}
}
```

GroupRefresher.choose and GroupRefresher.refresh (Posting) keep their signatures. new GroupRefresher: PostServicesFactory.build, and group-refresher.test.ts:35.

## Changing Groups

```typescript
// src/posting/groups/grouping-checker.ts
/** Checks a change against what the last read saved. Each method throws PostingRefusal. */
export class GroupingChecker {
  constructor(
    private readonly posts: PostRepository,
    private readonly loosePhotos: LoosePhotoReader,
    private readonly pattern: TagPattern,
  ) {}

  /** Returns the full name of the tag to make. */
  checkNewGroup(slug: string, assetIds: readonly string[]): string
  /** Returns the listed post to add them to. */
  checkAdding(postId: number, assetIds: readonly string[]): Post
  /** Returns the listed post that holds them all. */
  checkTakingOut(postId: number, assetIds: readonly string[]): Post
}

// src/posting/groups/models/group-change.ts
export class GroupChange {
  constructor(
    readonly postId: number,
    readonly outcome: ImportAfterChange,
  ) {}
}

// src/posting/groups/group-changer.ts
/** Changes a group by its tag in Immich, then reads the album again. */
export class GroupChanger {
  constructor(
    private readonly checker: GroupingChecker,
    private readonly posts: PostRepository,
    private readonly tagger: GroupTagger,
    private readonly importer: AlbumImporter,
  ) {}

  makeGroup(name: GroupName, assetIds: readonly string[]): Promise<GroupChange>
  addPhotos(postId: number, assetIds: readonly string[]): Promise<GroupChange>
  /** Takes the group's own tag off those photos. Throws PostingRefusal for a post never made. */
  undoGrouping(postId: number, assetIds: readonly string[]): Promise<GroupChange>
  takeOut(postId: number, assetIds: readonly string[]): Promise<GroupChange>
}
```

GroupName (Posting, new) is in [5-server.md](5-server.md#what-the-page-sends-and-is-sent). src/posting/groups/index.ts also exports AlbumImporter, AlbumPhotoRepository, GroupChanger, GroupingChecker and LoosePhotoReader (Posting, new).
