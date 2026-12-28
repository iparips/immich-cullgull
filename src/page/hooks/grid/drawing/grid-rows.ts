import { ThumbnailSize } from '../thumbnails/thumbnail-size'

/** Photos under one heading, or all of them when there are no headings. */
interface Section {
  start: number
  /** One past its last photo. */
  end: number
  /** Of its heading, where it has one. */
  top: number
}

/** Where each photo and month heading sits, in pixels from the top of the grid's first row. */
export class GridRows {
  static readonly HEADING_HEIGHT = 48
  static readonly GAP = 10
  private readonly rowHeight: number
  private readonly headingSpace: number
  private readonly sections: readonly Section[]

  constructor(
    readonly photoCount: number,
    readonly columnCount: number,
    /** Empty when the photos are not grouped by month. */
    readonly monthStarts: readonly number[] = [],
    readonly cellHeight: number = ThumbnailSize.SMALLEST.cellHeight,
  ) {
    this.rowHeight = cellHeight + GridRows.GAP
    this.headingSpace = monthStarts.length === 0 ? 0 : GridRows.HEADING_HEIGHT + GridRows.GAP
    this.sections = this.buildSections(monthStarts.length === 0 ? [0] : monthStarts)
  }

  getCellTop(index: number): number {
    const section = this.findSection(index)
    return section.top + this.headingSpace + this.getRow(section, index) * this.rowHeight
  }

  /** The top of the photo's row, or of the heading above it when it is the first of a month. */
  getRowTop(index: number): number {
    return this.getCellTop(index) - this.getHeadingHeight(index)
  }

  /** 0 unless the photo is in the first row of a month. Includes the gap below the heading. */
  getHeadingHeight(index: number): number {
    return this.getRow(this.findSection(index), index) === 0 ? this.headingSpace : 0
  }

  /** The first photo of the row at that height, or of the nearest row. */
  findRowStart(top: number): number {
    const section = this.sections.findLast((other) => other.top <= top) ?? this.sections[0]
    const lastRow = Math.max(0, this.countRows(section) - 1)
    const row = Math.floor((top - section.top - this.headingSpace) / this.rowHeight)
    return section.start + Math.min(Math.max(row, 0), lastRow) * this.columnCount
  }

  /** One past the last photo of the row. */
  findRowEnd(index: number): number {
    return Math.min(this.getRowStart(index) + this.columnCount, this.findSection(index).end)
  }

  /** The photo above or below, or the last of a shorter row. The same photo at either end. */
  findInNextRow(index: number, direction: -1 | 1): number {
    const rowStart = this.getRowStart(index)
    const neighbour = direction === 1 ? this.findRowEnd(index) : rowStart - 1
    if (neighbour < 0 || neighbour >= this.photoCount) return index
    const nextStart = this.getRowStart(neighbour)
    return Math.min(nextStart + index - rowStart, this.findRowEnd(nextStart) - 1)
  }

  equals(other: GridRows): boolean {
    return (
      this.photoCount === other.photoCount &&
      this.columnCount === other.columnCount &&
      this.cellHeight === other.cellHeight &&
      this.monthStarts.length === other.monthStarts.length &&
      this.monthStarts.every((start, index) => start === other.monthStarts[index])
    )
  }

  private buildSections(starts: readonly number[]): Section[] {
    let top = 0
    return starts.map((start, index) => {
      const section = { start, end: starts[index + 1] ?? this.photoCount, top }
      top += this.headingSpace + this.countRows(section) * this.rowHeight
      return section
    })
  }

  private countRows({ start, end }: Section): number {
    return Math.ceil((end - start) / this.columnCount)
  }

  private findSection(index: number): Section {
    return this.sections.findLast(({ start }) => start <= index) ?? this.sections[0]
  }

  private getRow({ start }: Section, index: number): number {
    return Math.floor((index - start) / this.columnCount)
  }

  private getRowStart(index: number): number {
    const section = this.findSection(index)
    return section.start + this.getRow(section, index) * this.columnCount
  }
}
