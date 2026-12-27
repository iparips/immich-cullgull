/** Where each photo sits, in pixels from the top of the first row. */
export class GridRows {
  /** Fits three lines of labels, the most a photo has in the narrowest cell. */
  static readonly CELL_HEIGHT = 304
  static readonly GAP = 10
  private static readonly ROW_HEIGHT = GridRows.CELL_HEIGHT + GridRows.GAP

  constructor(
    readonly photoCount: number,
    readonly columnCount: number,
  ) {}

  getCellTop(index: number): number {
    return Math.floor(index / this.columnCount) * GridRows.ROW_HEIGHT
  }

  /** The first photo of the row at that height, or of the nearest row. */
  findRowStart(top: number): number {
    const lastRow = Math.max(0, Math.ceil(this.photoCount / this.columnCount) - 1)
    const row = Math.floor(top / GridRows.ROW_HEIGHT)
    return Math.min(Math.max(row, 0), lastRow) * this.columnCount
  }

  equals(other: GridRows): boolean {
    return this.photoCount === other.photoCount && this.columnCount === other.columnCount
  }
}
