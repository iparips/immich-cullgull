---
created: 2026-12-27
updated: 2026-12-28
---

# Address Interfaces

## The Filters

```typescript
// src/culling/photo-filter.ts
class PhotoFilter {
  /** Anything it does not know counts as no filter, as does a year that is not four digits. */
  static parse(mark: string | null, year: string | null, orientation: string | null): PhotoFilter {} // new
}

// src/page/address/grid-search.ts, new
/** The grid's arrangement as the parameters that end an address. */
class GridSearch {
  static parse(search: string, albumId: string): GridArrangement {}
  static format(arrangement: GridArrangement, albumId: string): string {} // "" when it is as the album starts
}
```

GridSearch takes the album's ID for GridArrangement.start, which says whether that album starts by month. GridArrangement is unchanged.

## The Address

```typescript
// src/page/address/album-address.ts, new
type AddressedKind = 'grid' | 'photo' | 'group' | 'compare' | 'weekly-picks'

/** An address inside an album. Null stands for the list of albums. */
class AlbumAddress {
  private constructor(
    readonly albumId: string,
    readonly arrangement: GridArrangement,
    readonly kind: AddressedKind,
    readonly ids: readonly string[], // the photo's, the group's or the compared photos'. None for the others
  ) {}
  static build(albumId: string): AlbumAddress {} // the album's grid, as it starts
  static parse(location: Pick<Location, 'pathname' | 'search'>, historyState: unknown): AlbumAddress | null {}
  moveToGrid(): AlbumAddress {}
  moveToPhoto(photoId: string): AlbumAddress {}
  moveToGroup(groupId: string): AlbumAddress {}
  moveToComparison(photoIds: readonly string[]): AlbumAddress {}
  moveToWeeklyPicks(): AlbumAddress {}
  arrange(arrangement: GridArrangement): AlbumAddress {} // the same view
  getPath(): string {} // with the parameters
  getHistoryState(): { comparedIds: readonly string[] } | null {} // null for all but a comparison
}
```

## The Browser's Steps

```typescript
// src/page/address/browser-history.ts, new
/** The browser's own steps, each holding an address. */
class BrowserHistory {
  static readAddress(): AlbumAddress | null {} // puts right a path AlbumAddress would write in another way
  static isAt(address: AlbumAddress | null): boolean {}
  static push(address: AlbumAddress | null): void {}
  static replace(address: AlbumAddress | null): void {}
}
```

Only usePageAddress calls it. It keeps the calls to window.history out of the hook.

## What An Address Shows

```typescript
// src/page/address/view-finder.ts, new
type AddressedView =
  | { kind: 'grid' }
  | { kind: 'photo'; photo: Photo }
  | { kind: 'group'; group: PhotoGroup }
  | { kind: 'compare'; photoIds: readonly string[] } // those still in the album
  | { kind: 'weekly-picks'; screenshots: readonly Photo[] }
  | { kind: 'missing'; reason: string }

class ViewFinder {
  /** Screenshots are null when none are held. */
  static find(address: AlbumAddress, state: CullState, screenshots: readonly Photo[] | null): AddressedView {}
}

// src/page/address/album-navigator.ts, new
/** Where each button and key inside an album leads. */
class AlbumNavigator {
  constructor(private readonly navigation: AlbumNavigation) {}
  showGrid(): void {}
  showGroup(groupId: string): void {}
  showPhotos(photoIds: readonly string[]): void {} // one alone, or more compared
  showWeeklyPicks(): void {}
  arrange(arrangement: GridArrangement): void {}
  changeCompared(photoIds: readonly string[]): void {} // replaces the step, or pushes the grid when none is left
  closeView(): void {} // pushes the grid, unless another step shows by then
}
```

AlbumNavigation is in [6-hooks.md](6-hooks.md). A new AlbumNavigator is built on each render, so the step that AlbumNavigator.closeView names is the one on show when its button was pressed.
