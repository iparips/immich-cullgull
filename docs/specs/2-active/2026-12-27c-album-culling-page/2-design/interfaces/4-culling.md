---
created: 2026-12-27
updated: 2026-12-27
---

# Culling Interfaces

Value classes are immutable: a method that changes one returns a new instance.

The culling rules, in src/culling/, with no React and no browser calls:

```typescript
// photo-group.ts
class PhotoGroup {
  constructor(readonly photoIds: readonly string[], readonly hiddenIds: ReadonlySet<string>, readonly isMadeByHand: boolean) {}
  getShownIds(): string[] {}
  hide(photoId: string): PhotoGroup {}
  showAll(): PhotoGroup {}
  remove(photoIds: readonly string[]): PhotoGroup {} // ungrouping, and after a trash
}

// time-grouper.ts
const DEFAULT_GAP_SECONDS = 10
class TimeGrouper {
  static group(photos: readonly Photo[], gapSeconds: number): PhotoGroup[] {} // groups of two or more
}

// cull-album.ts
class CullAlbum {
  constructor(readonly photos: readonly Photo[], readonly pickedIds: ReadonlySet<string>, readonly lookedAtIds: ReadonlySet<string>) {}
  getUnculledPhotos(): Photo[] {} // no videos, picks or looked-at photos
  getUnpickedIds(): string[] {} // videos included
  setPicked(photoId: string, isPicked: boolean): CullAlbum {}
  markLookedAt(photoIds: readonly string[]): CullAlbum {}
  remove(photoIds: readonly string[]): CullAlbum {}
}

// group-rest.ts: what "delete the rest" would trash in one group
class GroupRest {
  constructor(readonly photoIds: string[], readonly hiddenCount: number, readonly keeperIds: string[]) {}
  static buildFromGroup(group: PhotoGroup, pickedIds: ReadonlySet<string>): GroupRest {}
  canBeTrashed(): boolean {} // false with no keepers, or nothing to trash
}

// cull-state.ts
class CullState {
  constructor(readonly album: CullAlbum, readonly groups: readonly PhotoGroup[], readonly currentIndex: number | null) {}
  groupByTime(gapSeconds: number): CullState {} // keeps groups made by hand, selects the first group
  groupByHand(photoIds: readonly string[]): CullState {} // takes them out of any other group, selects the new one
  selectGroup(index: number): CullState {}
  moveOn(): CullState {} // marks the current group looked at, drops it, selects the next
  replaceCurrentGroup(group: PhotoGroup): CullState {}
  replaceAlbum(album: CullAlbum): CullState {} // drops photos no longer in it from every group
  getCurrentGroup(): PhotoGroup | null {}
}

// rest-selection.ts: the album-level review
class RestSelection {
  constructor(readonly photoIds: readonly string[], readonly leftOutIds: ReadonlySet<string>) {}
  toggle(photoId: string): RestSelection {}
  getSelectedIds(): string[] {}
  getSelectedIdsInOtherAlbums(names: OtherAlbumNames): string[] {}
}
```

The server's client, in src/page-api/page-api.ts:

```typescript
class PageApi {
  constructor(fetchFn: FetchFn) {}
  listAlbums(): Promise<AlbumSummary[]> {}
  readAlbum(albumId: string): Promise<AlbumContents> {}
  readOtherAlbumNames(albumId: string): Promise<OtherAlbumNames> {}
  setPicked(photoId: string, isPicked: boolean): Promise<void> {}
  markLookedAt(photoIds: readonly string[]): Promise<void> {}
  trash(albumId: string, request: TrashRequest): Promise<TrashOutcome> {}
  downloadFullSize(photo: Photo, signal: AbortSignal): Promise<Blob> {}
  static getImageUrl(photo: Photo, size: ImageSize): string {}
}
```
