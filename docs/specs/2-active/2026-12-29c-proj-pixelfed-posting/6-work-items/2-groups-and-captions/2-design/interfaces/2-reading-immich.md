---
created: 2026-12-29
updated: 2027-01-01
---

# Interfaces: Reading From Immich

## The Shape Of A Tag

src/posting/rules/tag-pattern.ts. The page may import this package, so it stays free of Bun. PostServicesFactory (Posting, new) makes the one instance, and everything else is given it, so Settings changes one place.

```typescript
export class TagPattern {
  readonly shape = 'cullgull/{year}-{month}/{title}'
  readonly example = 'cullgull/2026-12/lisbon-trams'
  /** Whether it is cullgull, or under it. */
  isUnderStart(tagName: string): boolean {}
  /** The tag itself when it fits the shape, or the one above it that does. Null when neither. */
  findGroupTag(tagName: string): string | null {}
  /** Without cullgull/, such as 2026-12/lisbon-trams. */
  getShortName(tagName: string): string {}
}
```

## Searching

src/shared/immich/asset-searcher.ts gains a method, which AssetSearcher.findPhotos now maps over. src/shared/immich/index.ts already exports FoundAsset.

```typescript
export class AssetSearcher {
  /** As Immich gives them, for a caller that needs more of the camera's details than Photo holds. */
  findAssets<T extends FoundAsset>(filter: AssetFilter, withExif: boolean): Promise<T[]> {} // new
  findPhotos(filter: AssetFilter, withExif = false): Promise<Photo[]> {} // unchanged for its callers
}
```

CameraDetails and FoundPhoto (Posting, new) are interfaces, since ESLint allows a constructor four parameters. src/posting/immich/, which only reads:

```typescript
export interface CameraDetails { // models/camera-details.ts
  readonly make: string | null
  readonly model: string | null
  readonly lensModel: string | null
  readonly fNumber: number | null
  readonly exposureTime: string | null // as Immich writes it, such as 1/250
  readonly iso: number | null
  readonly focalLength: number | null
}
/** Never a video. */
export interface FoundPhoto { // models/found-photo.ts
  readonly assetId: string
  readonly fileName: string
  readonly isEdited: boolean
  /** Starts with "none" while Immich has no thumbhash. */
  readonly pictureVersion: string
  readonly camera: CameraDetails
  /** Full names of the tags that put it in another group too, or lie under this one's. */
  readonly otherTags: readonly string[]
}
export class FoundGroup { // models/found-group.ts
  constructor(
    readonly tagId: string,
    readonly tagName: string,
    readonly photos: readonly FoundPhoto[],
    readonly videoCount: number,
  ) {}
}
/** A tag that does not fit the shape, and how many of the album's photos are in no group because of it. */
export interface StrayTag { // models/stray-tag.ts
  readonly tagName: string
  readonly photoCount: number
}
export class AlbumGroups { // models/album-groups.ts
  constructor(readonly groups: readonly FoundGroup[], readonly strayTags: readonly StrayTag[]) {}
}
export interface PostTag { readonly id: string; readonly name: string } // models/post-tag.ts
export class PostTagReader { // post-tag-reader.ts
  constructor(private readonly sender: ImmichRequestSender, private readonly pattern: TagPattern) {}
  /** The tag cullgull, and every tag under it. Immich's value field is the full name. */
  readTags(): Promise<PostTag[]> {}
}
export class GroupReader { // group-reader.ts
  constructor(tagReader: PostTagReader, searcher: AssetSearcher, pattern: TagPattern) {}
  /** Groups with a photo or a video in the album, and the stray tags, each by tag name. */
  readGroups(albumId: string): Promise<AlbumGroups> {}
}
```

GroupReader (Posting, new) searches through ConcurrencyLimiter (Shared) with a limit of 4. Its filter is ScopeFilter.build (Shared) with tagIds added. Turning the photos found per tag into groups and strays would take it past 120 lines, so that goes to AlbumSorter in album-sorter.ts, private to the package.
