---
created: 2026-12-28
updated: 2026-12-28
---

# Scrolling Interfaces

All in src/page/hooks/grid/drawing.

```typescript
// grid-screen.ts
export class GridScreen {
  static measure(list: HTMLElement, listing: GridListing): GridScreen {} // took photoCount. No toolbar height
  findFirstShown(): number {} // same signature, no toolbar
  isWhollyShown(index: number): boolean {} // same signature, no toolbar
  /** Whether any of the photo's cell would be in the window once scrolled that far. */
  isPartlyShownAfter(distance: number, index: number): boolean {} // new
  /** headingHeight is room to leave above the cell. */
  getScrollTo(offset: number, headingHeight = 0): number {} // gains headingHeight
}
```

The private constructor of GridScreen loses toolbarHeight. GridScreen.measure is its only caller.

```typescript
// grid-place.ts
interface HeldRow {
  index: number
  /** From the top of the window to the row's cells. */
  offset: number
}

/** Where the grid was when the user left it, and the photos compared since. */
export class GridPlace { // new
  constructor(
    private readonly listedIds: readonly string[],
    private readonly focusedId: string | null,
    readonly held: HeldRow,
    private readonly comparedIds: readonly string[] = [],
  ) {}
  static measure(list: HTMLElement, listing: GridListing, focusedId: string | null): GridPlace {}
  setCompared(photoIds: readonly string[]): GridPlace {}
  /** The held photo, or the nearest still listed. Null when none is. */
  findHeld(photoIds: readonly string[]): string | null {}
  /** The nearest photo still listed to each one compared. Leaves out those never listed. */
  findCompared(photoIds: readonly string[]): string[] {}
  /** The first of findCompared, else the photo that had the focus, or the nearest to it. */
  findFocus(photoIds: readonly string[]): string | null {}
}
```

```typescript
// grid-scroller.ts
export class GridScroller {
  /** Null when the grid has no place to return to. It is used once, by the first settle. */
  constructor(private returnPlace: GridPlace | null = null) {} // new
  settle(list: HTMLElement, listing: GridListing, focusedId: string | null): DrawnPhotos {} // took photoIds
  follow(list: HTMLElement, listing: GridListing, focusedId: string | null): DrawnPhotos {} // took photoIds
}
```

```typescript
// use-drawn-photos.ts
export function useDrawnPhotos(
  listRef: RefObject<HTMLUListElement | null>,
  listing: GridListing, // was photoIds
  focusedId: string | null,
  returnPlace: GridPlace | null, // new
): DrawnPhotos {}
```

## Who Constructs What

- GridScroller: useDrawnPhotos, once, with its returnPlace.
- GridPlace: useAlbumGrid measures it as the grid is left. useScreen calls GridPlace.setCompared.

GridPlace arrives in part 1 of the build, before GridListing. Until part 3, GridPlace.measure, GridScreen.measure and GridScroller take photo IDs or a count where a GridListing is shown here.
