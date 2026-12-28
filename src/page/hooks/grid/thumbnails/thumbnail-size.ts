/** Three lines of labels, the most a photo has in the narrowest cell, and the cell's own edges. */
const LABELS_HEIGHT = 144

/** How large the grid draws its photos. */
export class ThumbnailSize {
  static readonly SMALLEST = new ThumbnailSize(160)

  /** Of the box a photo is fitted into, in pixels. */
  constructor(readonly imageHeight: number) {}

  get cellHeight(): number {
    return this.imageHeight + LABELS_HEIGHT
  }
}
