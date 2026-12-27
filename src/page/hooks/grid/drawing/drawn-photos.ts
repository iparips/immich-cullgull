import { GridRows } from './grid-rows'

/** Enough that scrolling shows no gap before the next rows are drawn. */
const PIXELS_BEYOND_SCREEN = 700

/** The whole rows drawn, from the photo at start up to the one before end. */
export class DrawnPhotos {
  static readonly NONE = new DrawnPhotos(new GridRows(0, 1), 0, 0)

  private constructor(
    readonly rows: GridRows,
    readonly start: number,
    readonly end: number,
  ) {}

  static build(rows: GridRows, screenTop: number, screenBottom: number): DrawnPhotos {
    const start = rows.findRowStart(screenTop - PIXELS_BEYOND_SCREEN)
    const lastRowStart = rows.findRowStart(screenBottom + PIXELS_BEYOND_SCREEN)
    return new DrawnPhotos(rows, start, Math.min(lastRowStart + rows.columnCount, rows.photoCount))
  }

  get heightAbove(): number {
    return this.rows.getCellTop(this.start)
  }

  get heightBelow(): number {
    return this.rows.getCellTop(this.rows.photoCount - 1) - this.rows.getCellTop(this.end - 1)
  }

  equals(other: DrawnPhotos): boolean {
    return this.start === other.start && this.end === other.end && this.rows.equals(other.rows)
  }
}
