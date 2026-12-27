---
created: 2026-12-27
updated: 2026-12-27
---

# Move And Route Interfaces

## Moves

```typescript
// src/server/moves/moved-photos.ts, new
class MovedPhotos {
  constructor(readonly movedIds: string[], readonly failure: string | null) {}
}

// src/server/moves/batch-mover.ts, new. Sends up to 500 photos at a time
class BatchMover {
  /** Stops at the first batch refused, then asks readMovedIdsFn what moved. */
  static move(
    photoIds: string[],
    sendFn: (batch: string[]) => Promise<void>,
    readMovedIdsFn: () => Promise<string[]>,
  ): Promise<MovedPhotos> {}
  /** Throws at the first batch refused. Sends nothing for no photos. */
  static sendAll(photoIds: readonly string[], sendFn: (batch: string[]) => Promise<void>): Promise<void> {}
}

// src/server/moves/photo-trasher.ts. Its constructor is unchanged
class PhotoTrasher {
  trash(albumId: string, photoIds: string[]): Promise<MovedPhotos> {} // loses canTrashFn. Does nothing for no photos
  restore(photoIds: readonly string[]): Promise<void> {} // took string[], but UndoRequest's lists are readonly
  refuseWhenTrashIsOff(): Promise<void> {} // was private. trash still calls it too
}

// src/server/moves/photo-archiver.ts, new
class PhotoArchiver {
  constructor(
    private readonly archiveRepository: ArchiveRepository,
    private readonly markRepository: MarkRepository,
  ) {}
  archive(albumId: string, photoIds: string[]): Promise<MovedPhotos> {}
  unarchive(photoIds: readonly string[]): Promise<void> {}
}

// src/server/moves/photo-mover.ts
class PhotoMover {
  constructor(
    private readonly photoTrasher: PhotoTrasher,
    private readonly markRepository: MarkRepository,
    private readonly archiveRepository: ArchiveRepository, // new in step 2
    private readonly photoArchiver: PhotoArchiver, // new in step 4
  ) {}
  /** Throws MoveRefusal, having moved nothing, when moving would not be safe. */
  applyMarks(albumId: string, request: MarksRequest): Promise<MoveOutcome> {} // new. Replaces trash and trashCulled
  archive(albumId: string, photoIds: string[]): Promise<MoveOutcome> {} // new, whatever the photos' marks
}

// src/server/moves/move-undoer.ts, new
class MoveUndoer {
  constructor(
    private readonly photoTrasher: PhotoTrasher,
    private readonly markRepository: MarkRepository,
    private readonly photoArchiver: PhotoArchiver,
  ) {}
  undo(request: UndoRequest): Promise<void> {}
}
```

PhotoMover is constructed in buildRoutes in src/main.ts, src/server/tests/rest-trasher.test.ts and src/server/routes/tests/api-routes.test.ts. The tests take the new arguments from aFakeImmich, described in [the test plan](../unit-tests/1-index.md).

## Routes And Wiring

```typescript
// src/server/routes/route.ts
interface ApiServices {
  photoMover: PhotoMover // was restTrasher
  moveUndoer: MoveUndoer // new. Replaces photoTrasher
}
```

- AlbumRoutes answers apply-marks and archive in place of trash and trash-culled. AlbumRoutes.readAlbum passes on toArchiveIds as it does the other marks, and no longer filters archivedIds.
- PhotoRoutes answers POST /api/undo in place of /api/restore, checking all four lists with RequestIds.checkAll. Its MARKS holds 'to-archive' in place of 'archived'.
- In src/main.ts, buildRoutes makes the ArchiveRepository, which buildMarkRepository no longer needs. A new buildMoveServices returns photoMover and moveUndoer, since the new services would take buildRoutes past ESLint's 20 lines.
