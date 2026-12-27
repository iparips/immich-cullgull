---
created: 2026-12-27
updated: 2026-12-27
---

# Immich And Mark Interfaces

## Immich

```typescript
// src/immich/scope-filter.ts
class ScopeFilter {
  static build(albumId: string): AssetFilter {} // an album's filter gains visibility: { eq: 'timeline' }
}

// src/immich/tag-repository.ts
class TagRepository {
  tag(photoIds: string[]): Promise<void> {} // took one ID
  untag(photoIds: string[]): Promise<void> {} // took one ID
}

// src/immich/archive-repository.ts
class ArchiveRepository {
  readArchivedIds(albumId: string): Promise<string[]> {} // unchanged. Its own visibility overrides ScopeFilter's
  archive(photoIds: string[]): Promise<void> {} // took one ID. PATCH /api/assets with ids and visibility
  unarchive(photoIds: string[]): Promise<void> {} // took one ID. The same call, and no longer reads the photo first
}
```

- Immich answers a tag call with one entry per photo. TagRepository throws ImmichError at the first refused for any reason but "duplicate" when tagging, or "not_found" when untagging.
- ArchiveRepository.unarchive need not check for hidden or locked photos: it is only given photos this page archived, and Immich refuses a locked one.
- AlbumReader.findSharedPhotoIds builds an album's filter itself, so it is unchanged.

## Marks

```typescript
// src/server/mark-repository.ts
interface AlbumMarks {
  toArchiveIds: string[] // replaces archivedIds
}
class MarkRepository {
  constructor(
    private readonly pickTag: TagRepository,
    private readonly cullTag: TagRepository,
    private readonly favouritePicks: FavouritePickRepository,
    private readonly toArchiveTag: TagRepository, // replaces archiveRepository
  ) {}
  readMarks(albumId: string): Promise<AlbumMarks> {} // a photo with several counts as picked, then to archive, then culled
  setMark(photoId: string, mark: PhotoMark): Promise<void> {} // same signature. Changes tags only
  removeArchivedMarks(photoIds: string[]): Promise<void> {} // new. Removes the cull and to-archive tags, and keeps picks
  restoreMark(photoIds: string[], mark: 'culled' | 'to-archive'): Promise<void> {} // new. Adds that tag alone
}
```

MarkRepository is constructed in three places. Each passes a TagRepository named "to-be-archived" as the fourth argument, and "to-be-deleted" in place of "cull" in the second: buildMarkRepository in src/main.ts, buildServices in src/server/tests/fakes.ts, and src/server/tests/mark-repository.test.ts.
