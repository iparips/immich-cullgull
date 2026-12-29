---
created: 2026-12-29
updated: 2026-12-29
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
  /** Full names of its other tags under post/. */
  readonly otherTags: readonly string[]
}
export class FoundGroup { // models/found-group.ts
  constructor(readonly tagId: string, readonly tagName: string, readonly photos: readonly FoundPhoto[]) {}
}
export class PostTagReader { // post-tag-reader.ts
  constructor(private readonly sender: ImmichRequestSender) {}
  /** Tags whose full name is post/ and something more. */
  readTags(): Promise<PostTag[]> {} // PostTag is { id: string; name: string }
}
export class GroupReader { // group-reader.ts
  constructor(tagReader: PostTagReader, searcher: AssetSearcher) {}
  /** Groups with photos in the album, by tag name. */
  readGroups(albumId: string): Promise<FoundGroup[]> {}
}
```

GroupReader (Posting, new) searches through ConcurrencyLimiter (Shared) with a limit of 4, using ScopeFilter.build (Shared) with tagIds added.
