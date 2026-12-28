import type { PictureSize } from '../wire/models/crops/crop-start'
import type { CropFrame } from './crop-frame'

export type ShapeName = 'Original' | '1:1' | '5:4' | '4:3' | '3:2' | '16:9'
export type FrameOrientation = 'landscape' | 'portrait'

/** Each long side over its short one. */
const ASPECTS: Record<Exclude<ShapeName, 'Original'>, number> = {
  '1:1': 1,
  '5:4': 5 / 4,
  '4:3': 4 / 3,
  '3:2': 3 / 2,
  '16:9': 16 / 9,
}
const SAME_ASPECT = 0.005

const isAlike = (aspect: number, other: number) => Math.abs(aspect / other - 1) <= SAME_ASPECT

export class CropShape {
  static readonly NAMES: readonly ShapeName[] = ['Original', '1:1', '5:4', '4:3', '3:2', '16:9']

  constructor(
    readonly name: ShapeName,
    readonly orientation: FrameOrientation,
  ) {}

  /**
   * Null when the frame has none of the shapes, to within half a percent. A square one gets the
   * photo's own orientation.
   */
  static find(frame: CropFrame, photo: PictureSize): CropShape | null {
    const orientations = CropShape.orderOrientations(photo)
    const shapes = CropShape.NAMES.flatMap((name) =>
      orientations.map((orientation) => new CropShape(name, orientation)),
    )
    return shapes.find((shape) => isAlike(shape.getAspect(photo), frame.aspect)) ?? null
  }

  getAspect(photo: PictureSize): number {
    const aspect = this.getLongAspect(photo)
    return this.orientation === 'landscape' ? aspect : 1 / aspect
  }

  /** A square has no orientation to choose. */
  isSquare(photo: PictureSize): boolean {
    return isAlike(this.getLongAspect(photo), 1)
  }

  private getLongAspect({ width, height }: PictureSize): number {
    if (this.name !== 'Original') return ASPECTS[this.name]
    return Math.max(width, height) / Math.min(width, height)
  }

  /** The photo's own first. */
  private static orderOrientations({ width, height }: PictureSize): readonly FrameOrientation[] {
    return width >= height ? ['landscape', 'portrait'] : ['portrait', 'landscape']
  }
}
