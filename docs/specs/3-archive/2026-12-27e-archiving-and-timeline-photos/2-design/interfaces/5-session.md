---
created: 2026-12-27
updated: 2026-12-27
---

# Session Interfaces

```typescript
// src/page/session/cull-session.ts
interface SessionContents {
  isMoving: boolean // was isTrashing
  /** What the last press moved, until it is undone. */
  lastMove: LastMove | null // replaces trashedIds
}
interface CullSession extends SessionContents {
  finishGroup(): Promise<void> // was trashRestOfGroup
  finishPhotos(photoIds: readonly string[]): Promise<void> // new, for photos compared without a group
  trashUnpicked(photoIds: readonly string[]): Promise<void> // was trashRestOf. The grid's button alone
  trashCulled(): Promise<void> // unchanged
  archiveMarked(): Promise<void> // new
  archivePhotos(photoIds: readonly string[]): Promise<void> // new
  undo(): Promise<void> // was undoTrash
}
```

```typescript
// src/page/session/moves/last-move.ts, new
class LastMove implements UndoRequest {
  constructor(
    readonly trashedIds: readonly string[],
    readonly archivedIds: readonly string[],
    readonly culledIds: readonly string[],
    readonly toArchiveIds: readonly string[],
  ) {}
  /** Null when nothing moved. Takes the marks from before the photos left the album. */
  static build(outcome: MoveOutcome, marks: PhotoMarks): LastMove | null {}
}

// src/page/session/moves/album-reloader.ts, new. SessionTrasher's private reloadAlbum, moved
class AlbumReloader {
  constructor(
    private readonly api: PageApi,
    private readonly albumId: string,
    private readonly sessionRepository: CullSessionRepository,
  ) {}
  reload(): Promise<void> {}
}

// src/page/session/moves/move-sender.ts, new. SessionTrasher's private trash, moved
class MoveSender {
  constructor(
    private readonly api: PageApi,
    private readonly albumId: string,
    private readonly sessionRepository: CullSessionRepository,
    private readonly albumReloader: AlbumReloader,
  ) {}
  /** Null when there was nothing to send, or the server refused, having said so. */
  applyMarks(request: MarksRequest): Promise<MoveOutcome | null> {}
  archive(photoIds: readonly string[]): Promise<MoveOutcome | null> {}
}

// src/page/session/moves/session-photo-mover.ts
class SessionPhotoMover {
  constructor(
    private readonly moveSender: MoveSender,
    private readonly sessionRepository: CullSessionRepository,
    private readonly groupMover: GroupMover,
    private readonly albumReloader: AlbumReloader,
  ) {}
  // finishGroup, finishPhotos, trashUnpicked, trashCulled, archiveMarked and archivePhotos, as on CullSession
}

// src/page/session/moves/session-undoer.ts, new. SessionTrasher.undoTrash, moved
class SessionUndoer {
  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
    private readonly albumReloader: AlbumReloader,
  ) {}
  undo(): Promise<void> {}
}

// src/page/session/moves/move-report.ts
class MoveReport {
  static describe(outcome: MoveOutcome, photos: readonly Photo[]): string {} // took a TrashOutcome
  static describeUndo(move: LastMove): string {} // replaces describeRestore
}

// src/page/session/moves/move-blocker.ts
interface PlannedMove { // replaces PlannedDelete
  trashCount: number
  archiveCount: number
  /** Why this button alone may not act, such as having no pick. */
  ownReason: string | null
}
class MoveBlocker {
  static findReason(session: CullSession, planned: PlannedMove): string | null {}
}
```

- CullSessionFactory constructs all four session classes. CullSessionFactory.buildChanges is at ESLint's 20 lines, so a new private method builds the changes that move photos.
- CullSessionRepository.replaceAlbum reads toArchiveIds. NOTHING_READ_YET holds isMoving: false and lastMove: null.
- GroupMover, MarkSaver, GridActions, PhotoActions and CullSessionFactory read isMoving.
