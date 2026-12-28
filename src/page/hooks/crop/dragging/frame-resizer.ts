import type { CropFrame } from '../../../../cropping'
import type { PictureSize } from '../../../../wire/models/crops/crop-start'
import type { CropDraft } from '../crop-draft'
import { type Point, rotate } from '../crop-placement'

/** Which way the corner lies from the frame's centre. */
export interface FrameCorner {
  x: -1 | 1
  y: -1 | 1
}

/** Resizes the frame by one corner. The opposite corner and the shape stay. */
export class FrameResizer {
  private readonly frame: CropFrame

  /** frameSize is the frame on the screen. */
  constructor(
    private readonly draft: CropDraft,
    private readonly photo: PictureSize,
    private readonly frameSize: PictureSize,
  ) {
    this.frame = draft.frame
  }

  /** How many times its size the frame gets, with the corner moved this far on the screen. */
  findFactor(corner: FrameCorner, moved: Point): number {
    const { width, height } = this.frameSize
    const along = corner.x * moved.x * width + corner.y * moved.y * height
    const factor = 1 + along / (width ** 2 + height ** 2)
    const least = Math.min(1, this.draft.smallestWidth / this.frame.width)
    return Math.min(Math.max(factor, least), this.findLargestFactor(corner))
  }

  resize(corner: FrameCorner, factor: number): CropFrame {
    const { centreX, centreY, width } = this.frame
    const shift = this.turnToPhoto(corner, (factor - 1) / 2)
    return this.frame.setWidth(width * factor).moveTo(centreX + shift.x, centreY + shift.y)
  }

  /** Where the first of the three corners that move meets the photo's edge. */
  private findLargestFactor({ x, y }: FrameCorner): number {
    const { centreX, centreY } = this.frame
    const toHeld = this.turnToPhoto({ x, y }, -0.5)
    const held = { x: centreX + toHeld.x, y: centreY + toHeld.y }
    const { width, height } = this.photo
    const factors = [
      { x, y },
      { x, y: 0 },
      { x: 0, y },
    ].flatMap((sides) => {
      const reach = this.turnToPhoto(sides, 1)
      return [
        FrameResizer.countReaches(held.x, reach.x, width),
        FrameResizer.countReaches(held.y, reach.y, height),
      ]
    })
    // The frame lies inside the photo already, but for rounding.
    return Math.max(1, Math.min(...factors))
  }

  /** So many widths and heights of the frame on the screen, in the photo's pixels. */
  private turnToPhoto({ x, y }: Point, share: number): Point {
    const { width, height, tilt } = this.frame
    return rotate({ x: x * width * share, y: y * height * share }, -tilt)
  }

  /** How many times the reach fits between the place and the edge it points to. */
  private static countReaches(from: number, reach: number, length: number): number {
    if (reach === 0) return Infinity
    return (reach > 0 ? length - from : -from) / reach
  }
}
