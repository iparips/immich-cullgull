import { DrawnPhotos } from './drawn-photos'
import type { GridListing } from './grid-listing'
import { GridRows } from './grid-rows'

const SPACE_ABOVE = 8
const SPACE_BELOW = 16

/** What the window shows of the grid at one moment. */
export class GridScreen {
  private constructor(
    readonly rows: GridRows,
    /** Of the window, from the top of the first row. */
    readonly top: number,
    readonly height: number,
  ) {}

  static measure(list: HTMLElement, listing: GridListing): GridScreen {
    // Lists the width of every column the browser fitted, filled or not.
    const columnCount = getComputedStyle(list).gridTemplateColumns.split(' ').length
    return new GridScreen(
      new GridRows(listing.photoIds.length, columnCount, listing.monthStarts),
      -list.getBoundingClientRect().top,
      window.innerHeight,
    )
  }

  findDrawn(): DrawnPhotos {
    return DrawnPhotos.build(this.rows, this.top, this.top + this.height)
  }

  /** The first photo of the top row in sight. */
  findFirstShown(): number {
    return this.rows.findRowStart(this.top + GridRows.GAP)
  }

  /** From the top of the window to the photo's cell. */
  getOffset(index: number): number {
    return this.rows.getCellTop(index) - this.top
  }

  isWhollyShown(index: number): boolean {
    const offset = this.getOffset(index)
    return offset >= 0 && offset + GridRows.CELL_HEIGHT <= this.height
  }

  /** Whether any of the photo's cell would be in the window once scrolled that far. */
  isPartlyShownAfter(distance: number, index: number): boolean {
    const offset = this.getOffset(index) - distance
    return offset + GridRows.CELL_HEIGHT > 0 && offset < this.height
  }

  /**
   * How far to scroll to bring a cell at that offset into view, moving as little as possible.
   * headingHeight is room to leave above the cell.
   */
  getScrollTo(offset: number, headingHeight = 0): number {
    const pastTop = offset - headingHeight - SPACE_ABOVE
    const pastBottom = offset + GridRows.CELL_HEIGHT + SPACE_BELOW - this.height
    return Math.min(pastTop, Math.max(pastBottom, 0))
  }
}
