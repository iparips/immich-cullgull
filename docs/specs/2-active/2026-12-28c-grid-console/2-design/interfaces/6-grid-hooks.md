---
created: 2026-12-28
updated: 2026-12-28
---

# Grid Hook Interfaces

All under src/page/hooks/grid.

```typescript
// grid-arrangement.ts
/** Which photos the grid lists, and whether by month. */
export class GridArrangement { // new
  constructor(readonly filter: MarkFilter = 'all', readonly year: number | null = null, readonly isByMonth = false) {}
  setFilter(filter: MarkFilter): GridArrangement {}
  setYear(year: number | null): GridArrangement {}
  /** Back to all when only the unpicked show, and otherwise to the unpicked. */
  toggleUnpicked(): GridArrangement {}
  toggleByMonth(): GridArrangement {}
}

// grid-opener.ts
export interface ScreenOpeners { // moved from grid-actions.ts, without onToggleUnpicked
  onCompare: (groupIds: readonly string[]) => void // took nothing
  onView: (photoIds: readonly string[]) => void
}
/** What Open, Compare and Enter open from the grid. */
export class GridOpener { // new
  /** The group that "Compare group" opens, or null with no groups. */
  readonly groupIndex: number | null
  readonly isEnterForGroup: boolean
  constructor(session: CullSession, selectedIds: ReadonlySet<string>, focusedId: string | null, screens: ScreenOpeners) {}
  viewPhotos(): void {} // the selected, or else the focused
  viewAlone(photoId: string): void {}
  compareGroup(): void {} // nothing while photos move
  openWithEnter(): void {}
}

// selection-actions.ts
export class SelectionActions { // new
  constructor(session: CullSession, selection: PhotoSelection) {}
  group(): void {}
  pick(): void {} // each is left alone where it has the mark already
  cull(): void {}
  unpick(): void {}
  hasUnpicked(): boolean {} // whether pick would change anything, and likewise the next two
  hasUnculled(): boolean {}
  hasPicked(): boolean {}
}

// grid-actions.ts
export class GridActions {
  constructor(session: CullSession, selection: PhotoSelection, opener: GridOpener, arranging: Arranging) {} // took grouping and screens
}
interface Arranging { // replaces Grouping
  gapText: string
  year: number | null
  onToggleUnpicked: () => void
}
```

GridActions.view, GridActions.compareGroup and GridActions.groupSelected go to the two new classes. It builds its SelectionActions and exposes it as selected. useAlbumGrid is the only place that constructs GridActions and GridOpener.

```typescript
// src/page/hooks/group-opener.ts
export class GroupOpener { // new
  /** Selects the group and passes its photos on. Does nothing with no group, or while photos move. */
  static open(session: CullSession, groupIndex: number | null, onCompare: (groupIds: readonly string[]) => void): void {}
}
```

GridOpener.compareGroup and PhotoActions.viewGroup both call GroupOpener.open.

```typescript
// use-album-grid.ts
export interface AlbumGridPorts extends ScreenOpeners {
  session: CullSession
  viewedId: string | null
  returnPlace: GridPlace | null // new
  arrangement: GridArrangement // new, for isUnpickedOnly and year
  onArrange: (arrangement: GridArrangement) => void // new, for onYearChange and onToggleUnpicked
  /** Told before the grid gives way to another view. */
  onLeave: (place: GridPlace) => void // new
}
```

- useAlbumGrid returns listing, opener, returnPlace and pane as well, and no longer listed and photoIds.
- It holds returnPlace in state, set to null by an effect once the grid has shown.
- It measures a GridPlace and calls onLeave before onCompare and onView.
- The initial focus: GridPlace.findFocus, else the nearest listed to viewedId, else the selected group's first photo. This replaces useStartAt.
