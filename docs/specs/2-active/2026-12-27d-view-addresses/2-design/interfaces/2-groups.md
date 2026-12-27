---
created: 2026-12-27
updated: 2026-12-27
---

# Group Interfaces

## Groups By Id

```typescript
// src/culling/photo-group.ts
class PhotoGroup {
  constructor(readonly photoIds: readonly string[], readonly isMadeByHand: boolean, readonly id: string) {} // gains id
  static build(photoIds: readonly string[], isMadeByHand: boolean): PhotoGroup {} // new, with a new id
  remove(photoIds: readonly string[]): PhotoGroup {} // same signature, keeps the id
}
```

Every `new PhotoGroup` in the repo, and where its id comes from:

- TimeGrouper.group and CullState.groupByHand - call PhotoGroup.build instead
- PhotoGroup.remove - passes this.id
- GroupRepository.read (new) - passes the stored id
- aGroup in src/testUtils/a-group.ts - gains an id field, "group" by default. A test with two groups names both
- src/culling/tests/photo-group.test.ts, time-grouper.test.ts and cull-state.test.ts - name an id, or compare photoIds where the id is random

```typescript
// src/culling/cull-state.ts
class CullState {
  findGroup(groupId: string): PhotoGroup | null {} // new
  findGroupsOf(photoIds: readonly string[]): PhotoGroup[] {} // new, each group once
  selectGroup(groupId: string): CullState {} // took an index. Unchanged when there is no such group
  moveOn(groupId: string): CullState {} // took nothing. Unchanged when there is no such group
  replaceGroup(group: PhotoGroup): CullState {} // was replaceCurrentGroup. Finds it by id, drops it when empty
  deleteGroupsOf(photoIds: readonly string[]): CullState {} // new, marks nothing looked at
  // selectAnyGroup is removed
}
```

The constructor, findGroupIndex, getCurrentGroup, groupByTime, groupByHand and replaceAlbum keep their signatures.

## The Session

```typescript
// src/page/session/cull-session.ts
interface SessionContents {
  isAlbumRead: boolean // new. False until the album is read, and when it cannot be
}
interface CullSession extends SessionContents {
  moveOn(groupId: string): Promise<void> // gains groupId
  trashRestOfGroup(groupId: string): Promise<void> // gains groupId
}

// src/page/session/group-mover.ts
class GroupMover {
  moveOn(groupId: string): Promise<void> {} // gains groupId
}

// src/page/session/session-trasher.ts
class SessionTrasher {
  trashRestOfGroup(groupId: string): Promise<void> {} // gains groupId
}
```

- CullSessionFactory.buildChanges passes groupId through to both.
- GroupComparison calls them with its group's id, and calls CullState.replaceGroup from takeOut. Its constructor is unchanged.
- aCullSession in src/testUtils/a-cull-session.ts and NOTHING_READ_YET in cull-session-repository.ts each gain isAlbumRead: true in the first, false in the second.

## Opening And Deleting Groups In The Grid

```typescript
// src/page/hooks/grid/grid-actions.ts
interface ScreenOpeners {
  onCompare: (groupId: string) => void // gains groupId
}
class GridActions {
  // selectGroupOf, private, finds the group by its photo and passes its id to CullState.selectGroup
  compareGroup(): void {} // same signature. Passes on the selected group's id, or the first's, and selects nothing
  deleteGroups(): void {} // new. Deletes the groups of the selected photos
}

// src/page/hooks/photo/photo-actions.ts
interface PhotoScreens {
  onCompare: (groupId: string) => void // gains groupId
}
class PhotoActions {
  viewGroup(): void {} // same signature. Passes on the group's id, and selects nothing
}

// src/page/views/grid/delete-group-button.tsx, new
interface DeleteGroupButtonProps {
  groupCount: number
  onDelete: () => void
}
function DeleteGroupButton(props: DeleteGroupButtonProps): JSX.Element {}

// src/page/views/grid/grid-toolbar.tsx
interface GridToolbarProps {
  selectedGroupCount: number // new. AlbumGrid counts CullState.findGroupsOf for the selected photos
  onDeleteGroups: () => void // new
}
```
