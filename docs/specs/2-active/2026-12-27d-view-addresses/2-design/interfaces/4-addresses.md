---
created: 2026-12-27
updated: 2026-12-27
---

# Address Interfaces

## The Address

```typescript
// src/page/address/grid-filter.ts, new
/** Which photos the grid lists. */
class GridFilter {
  constructor(readonly isUnpickedOnly: boolean, readonly year: number | null) {} // null for every year
  static parse(search: string): GridFilter {} // a year that is not four digits counts as none
  toggleUnpicked(): GridFilter {}
  chooseYear(year: number | null): GridFilter {}
  getSearch(): string {} // "" when nothing is filtered, or such as "?show=unpicked&year=2021"
}

// src/page/address/album-address.ts, new
type AddressedKind = 'grid' | 'photo' | 'group' | 'compare'

/** An address inside an album. Null stands for the list of albums. */
class AlbumAddress {
  private constructor(
    readonly albumId: string,
    readonly filter: GridFilter,
    private readonly kind: AddressedKind,
    private readonly ids: readonly string[], // none for the grid, one for a photo or a group
  ) {}
  static build(albumId: string): AlbumAddress {} // the album's grid, showing every photo
  static parse(location: Pick<Location, 'pathname' | 'search'>, historyState: unknown): AlbumAddress | null {}
  getPhotoId(): string | null {}
  getGroupId(): string | null {}
  getComparedIds(): readonly string[] | null {}
  moveToGrid(): AlbumAddress {}
  moveToPhoto(photoId: string): AlbumAddress {}
  moveToGroup(groupId: string): AlbumAddress {}
  moveToComparison(photoIds: readonly string[]): AlbumAddress {}
  toggleUnpicked(): AlbumAddress {}
  chooseYear(year: number | null): AlbumAddress {}
  getPath(): string {} // with the filter's search
  getHistoryState(): { comparedIds: readonly string[] } | null {} // null for all but a comparison
}

// src/page/address/addressed-view.ts, new
/** What an address shows of an album as it is now. */
class AddressedView {
  constructor(
    readonly photo: Photo | null,
    readonly group: PhotoGroup | null,
    readonly comparedIds: readonly string[], // those still in the album
    readonly missingReason: string | null, // null when there is something to show, the grid included
  ) {}
  static find(address: AlbumAddress, state: CullState): AddressedView {}
}
```

## The Hooks

```typescript
// src/page/hooks/address/use-page-address.ts, new
interface PageNavigation {
  address: AlbumAddress | null
  notice: string | null // why another address was replaced by this one
  step: number // goes up on push and popstate, not on replace
  push(address: AlbumAddress | null): void // clears the notice, and tries again when the browser drops the step
  replace(address: AlbumAddress | null, notice?: string): void // sets or clears it
}
interface AlbumNavigation extends PageNavigation {
  address: AlbumAddress
}
function usePageAddress(): PageNavigation {}

// src/page/hooks/address/use-missing-view.ts, new
/** Moves on from an address with nothing to show, before the browser paints. */
function useMissingView(state: CullState, navigation: AlbumNavigation, view: AddressedView): void {}

// src/page/hooks/address/use-shown-group.ts, new
/** Keeps the group on screen selected, for when the grid shows again. */
function useShownGroup(session: CullSession, group: PhotoGroup | null): void {}

// src/page/hooks/address/use-viewed-id.ts, new
/** The photo last seen outside the grid. Null after a group. */
function useViewedId(address: AlbumAddress): string | null {}

// src/page/hooks/albums/chosen-album.ts, new
type ChosenAlbum = Pick<AlbumSummary, 'id' | 'name'> // moved from album-picker.tsx
const NO_ALBUM: ChosenAlbum = { id: NO_ALBUM_ID, name: 'Photos not in an album' } // moved from album-picker.tsx

// src/page/hooks/albums/use-album-name.ts, new
/** Null until it is known. Leaves for the list of albums when the album is gone. */
function useAlbumName(api: PageApi, navigation: AlbumNavigation): string | null {}

// src/page/hooks/use-screen.ts, rewritten
function useScreen(session: CullSession, navigation: AlbumNavigation): {
  view: AddressedView
  viewedId: string | null
  comparison: Comparison | null // a GroupComparison, a SelectionComparison, or null
  comparisonKey: string // the group's id, or "selection-" and the step
  showGrid(): void
  showGroup(groupId: string): void
  showPhotos(photoIds: readonly string[]): void // one alone, or more compared
  toggleUnpicked(): void
  chooseYear(year: number | null): void
} {}
```

useScreen gives SelectionComparison an onChange that replaces the address with one holding the photos left. When none is left it pushes the grid.
