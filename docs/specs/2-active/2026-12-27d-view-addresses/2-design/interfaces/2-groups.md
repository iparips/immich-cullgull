---
created: 2026-12-27
updated: 2026-12-28
---

# Group Interfaces

## Groups By ID

```typescript
// src/culling/photo-group.ts
class PhotoGroup {
  constructor(readonly photoIds: readonly string[], readonly isMadeByHand: boolean, readonly id: string) {} // gains id
  static build(photoIds: readonly string[], isMadeByHand: boolean): PhotoGroup {} // new, with a new id
  remove(photoIds: readonly string[]): PhotoGroup {} // same signature, keeps the id
}
```

Every `new PhotoGroup` in the repo, and where its ID comes from:

- TimeGrouper.group and CullState.groupByHand - call PhotoGroup.build instead
- PhotoGroup.remove - passes this.id
- GroupRepository.read (new) - passes the stored ID
- aGroup in src/testUtils/a-group.ts - gains an id field, by default its photo IDs joined by a hyphen, so that two groups differ
- src/culling/tests/photo-group.test.ts, time-grouper.test.ts and cull-state.test.ts - name an ID, or compare photoIds where the ID is random

```typescript
// src/culling/cull-state.ts
class CullState {
  findGroup(groupId: string): PhotoGroup | null {} // new
  findGroupsOf(photoIds: readonly string[]): PhotoGroup[] {} // new, each group once
  selectGroup(groupId: string): CullState {} // took an index. Unchanged when there is no such group
  moveOn(groupId: string): CullState {} // took nothing. Unchanged when there is no such group
  replaceGroup(group: PhotoGroup): CullState {} // was replaceCurrentGroup. Finds it by ID, drops it when empty
  deleteGroupsOf(photoIds: readonly string[]): CullState {} // new, marks nothing looked at
}
```

The constructor, findGroupIndex, findGroupToOpen, getCurrentGroup, groupByTime, groupByHand, sortPhotos and replaceAlbum keep their signatures.

## The Session

```typescript
// src/page/session/cull-session.ts
interface SessionContents {
  isAlbumRead: boolean // new. False until the album is read, and when it cannot be
}
interface CullSession extends SessionContents {
  moveOn(groupId: string): Promise<void> // gains groupId
  trashGroupUnpicked(groupId: string): Promise<void> // gains groupId
}

// src/page/session/group-mover.ts
class GroupMover {
  moveOn(groupId: string, message: string | null = null): Promise<void> {} // gains groupId
}

// src/page/session/moves/session-photo-mover.ts
class SessionPhotoMover {
  trashGroupUnpicked(groupId: string): Promise<void> {} // gains groupId, and passes it to GroupMover.moveOn
}
```

- CullSessionFactory.buildChanges and CullSessionFactory.buildMoveChanges pass groupId through.
- aCullSession in src/testUtils/a-cull-session.ts gains isAlbumRead: true, and NOTHING_READ_YET in cull-session-repository.ts gains false. Both come with step 2 of the build.

## Opening Groups

Every onCompare takes the group's ID in place of its photos' IDs.

```typescript
// src/page/hooks/group-opener.ts
class GroupOpener {
  // Passes on the group's ID. Selects nothing once useShownGroup does it, in step 5 of the build
  static open(session: CullSession, groupIndex: number | null, onCompare: (groupId: string) => void): void {}
}

// src/page/hooks/grid/grid-opener.ts
interface ScreenOpeners {
  onCompare: (groupId: string) => void // took groupIds
}

// src/page/hooks/photo/photo-actions.ts
interface PhotoScreens {
  onCompare: (groupId: string) => void // took groupIds
  // onArchived is removed in step 5 of the build: useMissingView shows the next photo
}

// src/page/hooks/side-by-side/group-comparison.ts
class GroupComparison {
  constructor(session: CullSession, group: PhotoGroup, onOpenNext: (groupId: string) => void) {} // onOpenNext took groupIds
}
```

- buildScreens in src/page/hooks/grid/leaving-screens.ts wraps onCompare as it does now, with the new parameter type.
- GridActions.selectGroupOf, private, finds the group by its photo and passes its ID to CullState.selectGroup.
- GroupComparison calls CullSession.moveOn, CullSession.trashGroupUnpicked and CullState.replaceGroup with its own group.

## Deleting Groups In The Grid

```typescript
// src/page/hooks/grid/selection-actions.ts
class SelectionActions {
  countGroups(): number {} // new. Those the selected photos are in
  deleteGroups(): void {} // new. Keeps the selection
}

// src/page/views/grid/console/delete-group-button.tsx, new
function DeleteGroupButton(props: { selected: SelectionActions }): JSX.Element {}
```

GroupControls in view-section.tsx renders it last, with grid.actions.selected.
