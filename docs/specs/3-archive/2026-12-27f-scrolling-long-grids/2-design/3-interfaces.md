---
created: 2026-12-28
updated: 2026-12-28
---

# Long Grid Interfaces

The five new files sit in src/page/hooks/grid/drawing (new). useDrawnPhotos is the entry, and the rest are its parts. PhotoCells also reads GridRows for its two constants. Heights and offsets are CSS pixels.

GridRows says where each photo sits, counted from the top of the first row. Step 1 of the build order adds only its two public constants.

```typescript
// src/page/hooks/grid/drawing/grid-rows.ts
class GridRows {
  /** Fits three lines of labels, the most a photo has in the narrowest cell. */
  static readonly CELL_HEIGHT = 304
  static readonly GAP = 10
  constructor(readonly photoCount: number, readonly columnCount: number) {}
  getCellTop(index: number): number {}
  findRowStart(top: number): number {} // the first photo of the row at that height, or of the nearest row
  equals(other: GridRows): boolean {}
}
```

DrawnPhotos is the range of photos drawn.

```typescript
// src/page/hooks/grid/drawing/drawn-photos.ts
/** Enough that scrolling shows no gap before the next rows are drawn. */
const PIXELS_BEYOND_SCREEN = 700 // not exported

class DrawnPhotos {
  static readonly NONE: DrawnPhotos // no photos, in one column: what the first render draws
  private constructor(readonly rows: GridRows, readonly start: number, readonly end: number) {} // end is not drawn
  static build(rows: GridRows, screenTop: number, screenBottom: number): DrawnPhotos {}
  get heightAbove(): number {}
  get heightBelow(): number {}
  equals(other: DrawnPhotos): boolean {}
}
```

GridScreen is what the window shows of the grid at one moment.

```typescript
// src/page/hooks/grid/drawing/grid-screen.ts
class GridScreen {
  private constructor(
    readonly rows: GridRows,
    readonly top: number, // of the window, counted from the top of the first row
    readonly height: number, // window.innerHeight
    private readonly toolbarHeight: number, // of the element before the list, which stays over the photos
  ) {}
  static measure(list: HTMLElement, photoCount: number): GridScreen {}
  findDrawn(): DrawnPhotos {}
  findFirstShown(): number {} // the first photo of the top row in sight below the toolbar
  getOffset(index: number): number {} // from the top of the window to the photo's cell
  isWhollyShown(index: number): boolean {}
  getScrollTo(offset: number): number {} // how far to scroll, leaving 8px above the cell or 16px below
}
```

GridScroller keeps the held photo and the last focus between calls. Both methods return what to draw.

```typescript
// src/page/hooks/grid/drawing/grid-scroller.ts
class GridScroller {
  settle(list: HTMLElement, photoIds: readonly string[], focusedId: string | null): DrawnPhotos {}
  follow(list: HTMLElement, photoIds: readonly string[], focusedId: string | null): DrawnPhotos {}
}
```

The hook owns one GridScroller, and the listeners for scroll and resize on the window. The listeners draw inside flushSync.

```typescript
// src/page/hooks/grid/drawing/use-drawn-photos.ts
function useDrawnPhotos(
  listRef: RefObject<HTMLUListElement | null>,
  photoIds: readonly string[],
  focusedId: string | null,
): DrawnPhotos {}
```
