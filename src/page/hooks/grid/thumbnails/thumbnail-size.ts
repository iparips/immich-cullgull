/** Three lines of labels, the most a photo has in the narrowest cell, and the cell's own edges. */
const LABELS_HEIGHT = 144
const SMALLEST_COLUMN_WIDTH = 190

/** How large the grid draws its photos. */
export class ThumbnailSize {
  static readonly STEP = 16
  static readonly SMALLEST = new ThumbnailSize(160)
  static readonly LARGEST = new ThumbnailSize(480)

  /** Of the box a photo is fitted into, in pixels. */
  constructor(readonly imageHeight: number) {}

  /** SMALLEST unless the text is a height the slider can give. */
  static parse(text: string | null): ThumbnailSize {
    const height = Number(text)
    return ThumbnailSize.isOnSlider(height) ? new ThumbnailSize(height) : ThumbnailSize.SMALLEST
  }

  get cellHeight(): number {
    return this.imageHeight + LABELS_HEIGHT
  }

  /** Of the narrowest column. */
  get columnWidth(): number {
    return (this.imageHeight * SMALLEST_COLUMN_WIDTH) / ThumbnailSize.SMALLEST.imageHeight
  }

  private static isOnSlider(height: number): boolean {
    const { SMALLEST, LARGEST, STEP } = ThumbnailSize
    const isInRange = height >= SMALLEST.imageHeight && height <= LARGEST.imageHeight
    return isInRange && (height - SMALLEST.imageHeight) % STEP === 0
  }
}
