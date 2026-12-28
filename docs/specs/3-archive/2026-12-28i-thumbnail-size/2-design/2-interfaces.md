---
created: 2026-12-28
updated: 2026-12-28
---

# Interfaces

## New Files

src/page/hooks/grid/thumbnails/thumbnail-size.ts, a value for how large the grid draws its photos:

```typescript
export class ThumbnailSize {
  static readonly STEP = 16
  static readonly SMALLEST = new ThumbnailSize(160)
  static readonly LARGEST = new ThumbnailSize(480)

  /** Of the box a photo is fitted into, in pixels. */
  constructor(readonly imageHeight: number) {}

  /** SMALLEST unless the text is a height the slider can give. */
  static parse(text: string | null): ThumbnailSize {}

  /** Fits three lines of labels under the photo: 304 at the smallest. */
  get cellHeight(): number {}

  /** Of the narrowest column: 190 at the smallest, and in proportion above it. */
  get columnWidth(): number {}

  getImageSize(pixelRatio: number): GridImageSize {}
}

export type GridImageSize = Extract<ImageSize, 'thumbnail' | 'preview'>
```

src/page/hooks/grid/thumbnails/thumbnail-size-repository.ts, the one size kept in localStorage under immich-keepers.thumbnail-size:

```typescript
export class ThumbnailSizeRepository {
  /** SMALLEST when nothing usable is stored, or the browser refuses. */
  static read(): ThumbnailSize {}

  /** Does nothing when the browser refuses. */
  static save(size: ThumbnailSize): void {}
}
```

src/page/hooks/grid/thumbnails/use-thumbnail-size.ts, which reads the size once when the grid opens, and saves each change:

```typescript
export interface ThumbnailSizeState {
  size: ThumbnailSize
  changeSize: (size: ThumbnailSize) => void
}

export function useThumbnailSize(): ThumbnailSizeState {}
```

src/page/views/grid/console/size-slider.tsx, a range input labelled "Thumbnail size", from SMALLEST to LARGEST by STEP:

```typescript
export function SizeSlider(props: ThumbnailSizeState) {}
```

src/page/views/grid/cell-image.tsx, the thumbnail with the preview over it once loaded:

```typescript
export function CellImage(props: { photo: Photo; imageSize: GridImageSize }) {}
```

cancelLoadOnRemoval moves here from album-cell.tsx unchanged, and serves both pictures.

## Changed Types

```typescript
// src/page/hooks/grid/drawing/grid-rows.ts
class GridRows {
  // CELL_HEIGHT and ROW_HEIGHT go. HEADING_HEIGHT and GAP stay.
  constructor(
    readonly photoCount: number,
    readonly columnCount: number,
    readonly monthStarts: readonly number[] = [],
    readonly cellHeight: number = ThumbnailSize.SMALLEST.cellHeight, // new
  ) {}
  equals(other: GridRows): boolean {} // also compares cellHeight
}
```

GridScreen.measure passes the height it reads off the list. The other construction sites, DrawnPhotos.NONE and the tests, keep the default.

```typescript
// src/page/hooks/grid/drawing/grid-screen.ts
class GridScreen {
  static measure(list: HTMLElement, listing: GridListing): GridScreen {} // also reads --cell-height
  isWhollyShown(index: number): boolean {} // uses rows.cellHeight
  isPartlyShownAfter(distance: number, index: number): boolean {} // uses rows.cellHeight
  getScrollTo(offset: number, headingHeight = 0): number {} // uses rows.cellHeight
}
```

GridScroller (src/page/hooks/grid/drawing/grid-scroller.ts) gains only a private field, the cell height last seen. Its public methods keep their signatures.

## Changed Components

| Component   | Gains                          | From                                                      |
|-------------|--------------------------------|-----------------------------------------------------------|
| AlbumGrid   | A call to useThumbnailSize     | -                                                         |
| PhotoCells  | thumbnailSize: ThumbnailSize   | AlbumGrid                                                 |
| AlbumCell   | imageSize: GridImageSize       | PhotoCells, from getImageSize and window.devicePixelRatio |
| GridConsole | thumbnails: ThumbnailSizeState | AlbumGrid                                                 |
| ViewSection | thumbnails: ThumbnailSizeState | GridConsole                                               |

- Each component is drawn in one place in production. Tests draw them all through AlbumGrid, whose own props do not change.
- PhotoCells also writes --image-height and --column-width on the list, beside --cell-height.
- ViewSection adds a ViewBlock labelled "Size" after "Group", holding SizeSlider.

## Test Helper

stubGridLayout in src/testUtils/fake-layout.ts adds `--cell-height: 304px` to its .grid rule, for tests that measure a bare list. A list drawn by PhotoCells carries its own value, which wins. A scratch test on 2026-12-28 showed that happy-dom reads both.
