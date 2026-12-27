import { DrawnPhotos } from './drawn-photos'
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
    private readonly toolbarHeight: number,
  ) {}

  /** The toolbar is the element before the list, and stays over the photos. */
  static measure(list: HTMLElement, photoCount: number): GridScreen {
    // Lists the width of every column the browser fitted, filled or not.
    const columnCount = getComputedStyle(list).gridTemplateColumns.split(' ').length
    return new GridScreen(
      new GridRows(photoCount, columnCount),
      -list.getBoundingClientRect().top,
      window.innerHeight,
      list.previousElementSibling?.getBoundingClientRect().height ?? 0,
    )
  }

  findDrawn(): DrawnPhotos {
    return DrawnPhotos.build(this.rows, this.top, this.top + this.height)
  }

  /** The first photo of the top row in sight below the toolbar. */
  findFirstShown(): number {
    return this.rows.findRowStart(this.top + this.toolbarHeight + GridRows.GAP)
  }

  /** From the top of the window to the photo's cell. */
  getOffset(index: number): number {
    return this.rows.getCellTop(index) - this.top
  }

  isWhollyShown(index: number): boolean {
    const offset = this.getOffset(index)
    return offset >= this.toolbarHeight && offset + GridRows.CELL_HEIGHT <= this.height
  }

  /** Whether any of the photo's cell would be in the window once scrolled that far. */
  isPartlyShownAfter(distance: number, index: number): boolean {
    const offset = this.getOffset(index) - distance
    return offset + GridRows.CELL_HEIGHT > this.toolbarHeight && offset < this.height
  }

  /** How far to scroll to bring a cell at that offset into view, moving as little as possible. */
  getScrollTo(offset: number): number {
    const pastTop = offset - this.toolbarHeight - SPACE_ABOVE
    const pastBottom = offset + GridRows.CELL_HEIGHT + SPACE_BELOW - this.height
    return Math.min(pastTop, Math.max(pastBottom, 0))
  }
}
