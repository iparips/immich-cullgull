---
created: 2026-12-28
updated: 2026-12-28
---

# Undo Interfaces

```typescript
// src/page/session/albums/album-removal.ts
/** The photos one untick took out of an album. */
export class AlbumRemoval { // new
  constructor(readonly album: NamedAlbum, readonly photoIds: readonly string[], readonly isFromOpenAlbum: boolean) {}
  /** Null when none is left to put back. */
  without(photoIds: readonly string[]): AlbumRemoval | null {}
}
```

```typescript
// src/page/session/undo/undo-history.ts, moved
export type UndoStep = PhotoMove | CullStep | AlbumRemoval // gains AlbumRemoval

export class UndoHistory {
  static describe(step: UndoStep): string {} // gains "removal of 1"
  /** Leaves out the move and the culls after it. A removal made since stays. */
  dropFrom(move: PhotoMove): UndoHistory {} // keeps removals
  /** Takes these photos out of every removal from the album. */
  dropRemoved(albumId: string, photoIds: readonly string[]): UndoHistory {} // new
}
```

```typescript
// src/page/session/undo/undo-blocker.ts
export class UndoBlocker { // new
  static isBlocked(contents: SessionContents, step: UndoStep): boolean {}
}
```

```typescript
// src/page/session/undo/photo-move-undoer.ts
export class PhotoMoveUndoer { // new, takes undoMove from SessionUndoer unchanged
  constructor(api: PageApi, sessionRepository: CullSessionRepository, albumReloader: AlbumReloader) {}
  undo(move: PhotoMove): Promise<void> {}
}
```

```typescript
// src/page/session/undo/session-undoer.ts, moved
export class SessionUndoer {
  constructor(sessionRepository: CullSessionRepository, culler: SessionCuller, moveUndoer: PhotoMoveUndoer, albumRemover: SessionAlbumRemover) {} // was api, sessionRepository, albumReloader, culler
}
```

A constructor may take four parameters at most, so undoing a move leaves SessionUndoer to make room. CullSessionFactory.buildMarkChanges is the only place that builds a SessionUndoer. CullSessionFactory.buildChanges builds the SessionAlbumRemover and hands it to CullSessionFactory.buildMarkChanges as a fourth parameter.

CullSessionFactory.buildChanges has 18 of its 20 lines, so the four changes to albums leave it:

```typescript
// src/page/session/cull-session-factory.ts
type AlbumChanges = Pick<CullSession, 'addToAlbum' | 'addToNewAlbum' | 'removeFromAlbum' | 'putBackInAlbum'> // new

export class CullSessionFactory {
  private static buildAlbumChanges(api: PageApi, sessionRepository: CullSessionRepository, albumRemover: SessionAlbumRemover): AlbumChanges {} // new, builds the SessionAlbumAdder
}
```
