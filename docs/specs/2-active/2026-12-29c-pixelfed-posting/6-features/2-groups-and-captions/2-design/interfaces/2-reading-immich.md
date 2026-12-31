---
created: 2026-12-29
updated: 2026-12-31
---

# Interfaces: Reading From Immich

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
export interface FoundPhoto { // models/found-photo.ts
  readonly assetId: string
  readonly fileName: string
  readonly isVideo: boolean
  readonly isEdited: boolean
  /** Starts with "none" while Immich has no thumbhash. */
  readonly pictureVersion: string
  readonly camera: CameraDetails
  /** Full names of its other tags two or more levels below cullgull. */
  readonly otherTags: readonly string[]
}
export class FoundGroup { // models/found-group.ts
  constructor(readonly tagId: string, readonly tagName: string, readonly photos: readonly FoundPhoto[]) {}
}
/** A tag with no title, and how many of the album's photos have nothing better. */
export interface StrayTag { // models/stray-tag.ts
  readonly tagName: string
  readonly photoCount: number
}
export class AlbumGroups { // models/album-groups.ts
  constructor(readonly groups: readonly FoundGroup[], readonly strayTags: readonly StrayTag[]) {}
}
export class PostTagReader { // post-tag-reader.ts
  constructor(private readonly sender: ImmichRequestSender) {}
  /** The tag cullgull, and every tag under it. */
  readTags(): Promise<PostTag[]> {} // PostTag is { id: string; name: string }
}
export class GroupReader { // group-reader.ts
  constructor(tagReader: PostTagReader, searcher: AssetSearcher) {}
  /** Groups with photos in the album, and the stray tags, each by tag name. */
  readGroups(albumId: string): Promise<AlbumGroups> {}
}
```

GroupReader (Posting, new) searches through ConcurrencyLimiter (Shared) with a limit of 4, using ScopeFilter.build (Shared) with tagIds added.
