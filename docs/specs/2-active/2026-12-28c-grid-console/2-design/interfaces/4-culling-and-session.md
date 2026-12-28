---
created: 2026-12-28
updated: 2026-12-28
---

# Culling And Session Interfaces

## Culling

```typescript
// src/culling/cull-album.ts
export type MarkFilter = 'all' | 'unpicked' | 'picked' // new, exported from the index

export class CullAlbum {
  /** The year's photos that pass the filter, with shownId among them whatever its mark. */
  getListedPhotos(filter: MarkFilter, shownId: string | null, year: number | null = null): readonly Photo[] {} // took isUnpickedOnly
}
```

- 'unpicked' leaves out photos marked to archive, as now. 'picked' lists those in CullAlbum.pickedIds.
- 'all' with no year still returns CullAlbum.photos itself, which keeps the months from being found again.
- Callers: useAlbumGrid, and AlbumScreen in album-view.tsx.

```typescript
// src/culling/cull-state.ts
export class CullState {
  /** The selected group, else the one at or after the photo, else the first. Null with no groups. */
  findGroupToOpen(photoId: string | null): number | null {} // new
  replaceCurrentGroup(group: PhotoGroup): CullState {} // same signature. Drops an empty group and selects the next
}
```

CullState.selectAnyGroup goes. GridActions.compareGroup was its only caller.

```typescript
// src/culling/group-rest.ts
export class GroupRest {
  /** Trashes all but the picks and the photos marked to archive, and archives nothing. */
  buildTrashRequest(): MarksRequest {} // replaces buildMarksRequest
}
```

GroupRest.hasMarks and GroupRest.canBeTrashed go. The four lists stay.

MarksRequest gains trashesUnpicked. Without it, PhotoMover.applyMarks trashes only photos still culled in Immich.

## Session

```typescript
// src/page/session/cull-session.ts
export interface CullSession extends SessionContents {
  /** Trashes all of the current group but its picks and the marked, then closes it if all moved. */
  trashGroupUnpicked(): Promise<void> // replaces finishGroup
  /** True when every photo asked for was moved. */
  trashUnpicked(photoIds: readonly string[]): Promise<boolean> // returned void
  /** Trashes those of these photos that are culled. */
  trashCulled(photoIds: readonly string[]): Promise<void> // took nothing
  /** True when all of them were archived. */
  archivePhotos(photoIds: readonly string[]): Promise<boolean> // returned void
}
```

- CullSession.finishPhotos goes: SelectionComparison calls CullSession.trashUnpicked.
- SessionPhotoMover (src/page/session/moves/session-photo-mover.ts) has the same four methods, and loses SessionPhotoMover.finishGroup and SessionPhotoMover.finishPhotos.
- SessionPhotoMover.trashUnpicked returns false when nothing was sent, the server refused, or a photo was kept.
- CullSessionFactory passes the new arguments on, and MoveChanges in the same file names trashGroupUnpicked.
- aCullSession in src/testUtils/a-cull-session.ts mocks the same names, and its trashUnpicked answers true.

```typescript
// src/page/session/group-mover.ts
export class GroupMover {
  moveOn(): Promise<void> {} // same signature. Adds its failure to the message, where it replaced it
}
```

SessionPhotoMover.trashGroupUnpicked relies on GroupMover.moveOn changing the state before its first await, which it does today.

## No Constructor Changes

SessionPhotoMover, GroupMover and MoveSender are built as now, in CullSessionFactory. MoveBlocker and MoveReport are unchanged.

## Undoing

```typescript
// src/page/session/moves/undo-history.ts
export class UndoHistory { // new, in SessionContents.history in place of lastMove
  add(step: PhotoMove | CullStep): UndoHistory {}
  /** Passes over culls since taken off. */
  findLast(album: CullAlbum): PhotoMove | CullStep | null {}
  dropFrom(move: PhotoMove): UndoHistory {}
}

// src/page/session/session-culler.ts
/** Behind CullSession.cull and CullSession.toggleMark. */
export class SessionCuller { // new
  toggle(photoId: string, mark: ToggledMark): Promise<void> {}
  cull(photoIds: readonly string[]): Promise<void> {}
  takeBack(step: CullStep): Promise<void> {}
}
```

- PhotoMove is LastMove renamed. CullStep (new) holds the photos one press culled, each with the mark it had.
- A cull is never dropped from the history. Once its photos are no longer culled, UndoHistory.findLast passes over it, so an undo that could not be saved can be tried again.
