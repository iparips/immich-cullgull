---
created: 2026-12-27
updated: 2026-12-27
---

# Shared Interfaces

## What The Server And Page Send Each Other

```typescript
// src/wire/models/photo-mark.ts
type PhotoMark = 'picked' | 'culled' | 'to-archive' | 'none' // 'to-archive' replaces 'archived'

// src/wire/models/album-contents.ts
interface AlbumContents {
  toArchiveIds: string[] // replaces archivedIds
}
```

```typescript
// src/wire/models/move-outcome.ts, new. Replaces trash-outcome.ts
interface MoveOutcome {
  trashedIds: string[]
  archivedIds: string[]
  /** Asked for, but left where they were. */
  keptIds: string[]
  /** Null when every step worked. */
  failure: string | null
}
```

```typescript
// src/wire/models/move-requests.ts, new. Replaces trash-request.ts
interface MarksRequest {
  trashIds: string[]
  archiveIds: string[] // from step 4
  /** The picks the page believes are being kept. Without any, only culled photos are trashed. */
  keeperIds: string[]
}

/** What the last press moved, and the marks that archiving removed. */
interface UndoRequest {
  trashedIds: readonly string[]
  archivedIds: readonly string[]
  culledIds: readonly string[]
  toArchiveIds: readonly string[]
}
```

```typescript
// src/page-api/page-api.ts
class PageApi {
  applyMarks(albumId: string, request: MarksRequest): Promise<MoveOutcome> {} // new. POST /api/albums/ID/apply-marks
  archive(albumId: string, photoIds: readonly string[]): Promise<MoveOutcome> {} // new. POST /api/albums/ID/archive
  undo(request: UndoRequest): Promise<void> {} // new. POST /api/undo
  // trash, trashCulled and restore are removed
}
```

## Marks And Groups

```typescript
// src/culling/photo-marks.ts
interface MarkedIds {
  toArchiveIds?: Iterable<string> // replaces archivedIds
}
class PhotoMarks {
  readonly toArchiveIds: ReadonlySet<string> // replaces archivedIds, third in the constructor as today
}

// src/culling/cull-album.ts
class CullAlbum {
  get toArchiveIds(): ReadonlySet<string> {} // replaces archivedIds
}
```

CullAlbum.isKept, CullAlbum.getMark, CullAlbum.getToggledMark and CullAlbum.getPhotosToGroup change by that name alone. They already treat the mark as the requirements ask: a marked photo is spared, left out of "Show unpicked" and "Group by time", and goes back to picked when a favourite loses the mark.

```typescript
// src/culling/group-rest.ts
class GroupRest {
  constructor(
    readonly photoIds: string[], // neither picked nor marked to archive, as today
    readonly culledIds: string[], // was culledCount. Those of photoIds that are culled
    readonly keeperIds: string[],
    readonly toArchiveIds: string[], // new
  ) {}
  static build(photoIds: readonly string[], album: CullAlbum): GroupRest {} // same signature
  canBeTrashed(): boolean {} // unchanged. Now asked by "Delete the unpicked" alone
  hasMarks(): boolean {} // new. True when any photo is picked, culled or marked to archive
  /** What finishing the photos asks for. Without a pick, only the culled are trashed. */
  buildMarksRequest(): MarksRequest {} // new
}
```

Only GroupRest.build and src/culling/tests/group-rest.test.ts construct a GroupRest. PhotoMarks is constructed only in photo-marks.ts.
