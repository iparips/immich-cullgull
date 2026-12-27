---
created: 2026-12-28
updated: 2026-12-28
---

# Request And Session Interfaces

## Requests

```typescript
// src/page-api/page-api.ts
export class PageApi {
  listAddableAlbums(): Promise<AddableAlbums> {} // new
  addToAlbum(albumId: string, photoIds: readonly string[]): Promise<AlbumAddOutcome> {} // new
  addToNewAlbum(name: string, photoIds: readonly string[]): Promise<AlbumAddOutcome> {} // new
}
```

## Session

All in src/page/session.

```typescript
// added-albums.ts
/** The albums that photos were added to since this one was opened. */
export class AddedAlbums { // new
  constructor(private readonly adds: readonly { photoIds: readonly string[]; name: string }[] = []) {}
  add(photoIds: readonly string[], name: string): AddedAlbums {}
  /** Leaves out a name the photo already has. */
  mergeInto(names: OtherAlbumNames): OtherAlbumNames {}
}

// cull-session-repository.ts
export class CullSessionRepository {
  /** Keeps the names of albums added to while these were being read. */
  setOtherAlbumNames(names: OtherAlbumNames): void {} // new, called by SessionOpener.readOtherAlbumNames
  /** Shows once the names are read, if they are not yet. */
  addAlbumName(photoIds: readonly string[], name: string): void {} // new
}

// album-add-report.ts
export class AlbumAddReport { // new
  static describe(albumName: string, outcome: AlbumAddOutcome): string {}
}

// session-album-adder.ts
export class SessionAlbumAdder { // new
  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
  ) {}
  async addToAlbum(photoIds: readonly string[], album: Pick<AlbumSummary, 'id' | 'name'>): Promise<void> {}
  async addToNewAlbum(photoIds: readonly string[], name: string): Promise<void> {}
}

// cull-session.ts
export interface SessionContents {
  /** True while photos move, or move back. Every change but adding to an album is ignored meanwhile. */
  isMoving: boolean // only the comment changes
}
export interface CullSession extends SessionContents {
  addToAlbum(photoIds: readonly string[], album: Pick<AlbumSummary, 'id' | 'name'>): Promise<void> // new
  /** Makes the album with the photos in it. */
  addToNewAlbum(photoIds: readonly string[], name: string): Promise<void> // new
}
```

- CullSessionFactory.buildChanges constructs SessionAlbumAdder and passes both methods on. The type SessionChanges in that file names them too.
- src/page/session/moves/move-report.ts exports countPhotos, which AlbumAddReport and AlbumMenu use.
