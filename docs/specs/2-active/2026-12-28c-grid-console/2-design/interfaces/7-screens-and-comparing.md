---
created: 2026-12-28
updated: 2026-12-28
---

# Screen And Comparing Interfaces

All under src/page/hooks.

## Which View Shows

```typescript
// use-screen.ts
interface Place {
  screen: 'grid' | 'compare' | 'photo'
  viewedId: string | null // now null whenever photos are compared
  comparedIds: readonly string[] // of a group, those it had when opened. Was null for a group
  isGroup: boolean // new
}
export function useScreen(session: CullSession): {
  screen: Place['screen']
  viewedId: string | null
  comparison: Comparison | null
  /** Null after viewing one photo, which the grid scrolls to instead. */
  returnPlace: GridPlace | null // new
  keepGridPlace: (place: GridPlace) => void // new, passed as onLeave
  showGrid: () => void
  showGroup: (groupIds: readonly string[]) => void // took nothing
  showPhotos: (photoIds: readonly string[]) => void
} {}
```

The effect that calls leaveCompare once there is no comparison stays as it is.

PhotoActions.viewGroup passes the group's IDs to PhotoScreens.onCompare, which takes them now.

## Side By Side

```typescript
// side-by-side/comparison.ts
export interface Comparison {
  readonly photoIds: readonly string[]
  readonly isGroup: boolean
  takeOut(photoId: string): void
  /** Closes the view once all have moved. */
  trashUnpicked(): void // replaces finish
  /** Marks a group looked at, on the way to the grid. */
  leave(): void // new
  /** Leaves a group for the next one. */
  openNext(): void // replaces moveOn
}

// side-by-side/group-comparison.ts
export class GroupComparison implements Comparison {
  constructor(session: CullSession, group: PhotoGroup, onOpenNext: (groupIds: readonly string[]) => void) {} // gains onOpenNext
}

// side-by-side/selection-comparison.ts
export class SelectionComparison implements Comparison {
  constructor(session: CullSession, photoIds: readonly string[], onChange: (photoIds: string[]) => void, onClose: () => void) {} // gains onClose
}

// side-by-side/compare-actions.ts
export class CompareActions {
  /** The unpicked, the culled, then the marked. */
  readonly moveActions: readonly MoveAction[] // new
  toggleMark(photoId: string, mark: ToggledMark): void {} // replaces togglePick, toggleCull and toggleArchive
  openNext(): void {} // replaces moveOn
}
```

- useScreen constructs both comparisons. It passes showGroup as onOpenNext, and for onClose a change that applies only while the photos compared are still the ones it was made for. A delete that finishes late then cannot close another comparison.
- The tests that construct them: compare-view.test.tsx:33 and 150, compare-selection.test.tsx:23 and compare-actions.test.ts:22.
- CompareActions.finish and CompareActions.findFinishBlocker go, and so do finish-label.ts and its test.
- GroupComparison.openNext does nothing while photos move. It passes the next group's IDs on only when there is one.

## Acting

```typescript
// move-actions/move-action.ts
/** A button that takes photos out of the album, and why it may not be pressed. */
export class MoveAction { // new
  constructor(readonly button: { label: string; count: number; isDelete: boolean }, readonly blocker: string | null, private readonly moveFn: () => void) {}
  /** Nothing while blocked. */
  run(): void {}
  /** The first blocker among the deletes with photos to move, or null. */
  static findBlockerToShow(actions: readonly MoveAction[]): string | null {}
}

// move-actions/move-action-factory.ts
export class MoveActionFactory { // new
  constructor(session: CullSession) {}
  /** labelEnd is such as ' of 2024' or ' (Shift+D)'. The grid alone gives needsPick. */
  buildTrashUnpicked(photoIds: readonly string[], trashFn: () => void, options?: { labelEnd?: string; needsPick?: boolean }): MoveAction {}
  buildTrashCulled(photoIds: readonly string[]): MoveAction {}
  buildArchivePhoto(photoId: string | null, archiveFn: (photoId: string) => void): MoveAction {}
  buildArchiveSelected(photoIds: readonly string[]): MoveAction {}
}
```

CompareActions and GridConsole each construct a MoveActionFactory from their session.
