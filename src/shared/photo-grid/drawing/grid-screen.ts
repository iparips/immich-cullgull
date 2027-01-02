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
    /** At the top of the window, by what the page keeps there while the grid scrolls. */
    private readonly coveredHeight: number,
  ) {}

  static measure(list: HTMLElement, listing: GridListing): GridScreen {
    const style = getComputedStyle(list)
    // Lists the width of every column the browser fitted, filled or not.
    const columnCount = style.gridTemplateColumns.split(' ').length
    const cellHeight = parseFloat(style.getPropertyValue('--cell-height'))
    return new GridScreen(
      new GridRows(listing.photoIds.length, columnCount, listing.monthStarts, cellHeight),
      -list.getBoundingClientRect().top,
      window.innerHeight,
      parseFloat(style.getPropertyValue('--covered-height')) || 0,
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
    return offset >= this.coveredHeight && offset + this.rows.cellHeight <= this.height
  }

  /** Whether any of the photo's cell would be in the window once scrolled that far. */
  isPartlyShownAfter(distance: number, index: number): boolean {
    const offset = this.getOffset(index) - distance
    return offset + this.rows.cellHeight > 0 && offset < this.height
  }

  /**
   * How far to scroll to bring a cell at that offset into view, moving as little as possible.
   * headingHeight is room to leave above the cell.
   */
  getScrollTo(offset: number, headingHeight = 0): number {
    const pastTop = offset - headingHeight - SPACE_ABOVE - this.coveredHeight
    const pastBottom = offset + this.rows.cellHeight + SPACE_BELOW - this.height
    return Math.min(pastTop, Math.max(pastBottom, 0))
  }
}
