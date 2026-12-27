---
created: 2026-12-28
updated: 2026-12-28
---

# Row And Month Interfaces

All in src/page/hooks/grid/drawing.

```typescript
// photo-month.ts
/** Where a month's photos start in the grid's list. */
export class PhotoMonth { // new
  constructor(
    readonly start: number,
    /** Such as "March 2024". */
    readonly label: string,
  ) {}
}
```

```typescript
// grid-listing.ts
/** The photos the grid lists, in order, and the months they are shown under. */
export class GridListing { // new
  readonly photoIds: readonly string[]
  readonly monthStarts: readonly number[]
  constructor(readonly photos: readonly Photo[], readonly months: readonly PhotoMonth[]) {}
  /** With no months unless they are asked for. */
  static build(photos: readonly Photo[], isByMonth: boolean): GridListing {}
}
```

```typescript
// grid-rows.ts
export class GridRows {
  static readonly CELL_HEIGHT = 304 // unchanged
  static readonly GAP = 10 // unchanged
  static readonly HEADING_HEIGHT = 48 // new
  constructor(
    readonly photoCount: number,
    readonly columnCount: number,
    /** Empty when the photos are not grouped by month. */
    readonly monthStarts: readonly number[] = [], // new
  ) {}
  getCellTop(index: number): number {} // now counts headings and short rows
  /** The top of the photo's row, or of the heading above it when it is the first of a month. */
  getRowTop(index: number): number {} // new
  /** 0 unless the photo is in the first row of a month. Includes the gap below the heading. */
  getHeadingHeight(index: number): number {} // new
  findRowStart(top: number): number {} // same signature. A heading counts as the row below it
  /** One past the last photo of the row. */
  findRowEnd(index: number): number {} // new
  /** The photo above or below, or the last of a shorter row. The same photo at either end. */
  findInNextRow(index: number, direction: -1 | 1): number {} // new
  equals(other: GridRows): boolean {} // also compares each month's start
}
```

GridRows.getCellTop with an index of -1, which DrawnPhotos.heightBelow asks for in an empty grid, uses the first section.

```typescript
// drawn-photos.ts
export class DrawnPhotos {
  static build(rows: GridRows, screenTop: number, screenBottom: number): DrawnPhotos {} // same signature. end is GridRows.findRowEnd of the last row
  get heightAbove(): number {} // now GridRows.getRowTop of start
}
```

## Who Constructs What

- GridRows: GridScreen.measure, which passes GridListing.monthStarts, and DrawnPhotos.NONE, unchanged.
- GridListing: useAlbumGrid, kept by useMemo on the photos listed and isByMonth.
