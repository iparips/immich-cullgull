import { CropFrame, CropShape, type FrameOrientation, type ShapeName } from '../../../cropping'
import type { CropStart } from '../../../wire/models/crops/crop-start'

const LEAST_PIXELS = 100
export const MOST_TILT = 45

/** The frame asked for, and the one shown, which has no blank corner. */
export class CropDraft {
  readonly frame: CropFrame

  constructor(
    private readonly start: CropStart,
    private readonly wanted: CropFrame,
  ) {
    this.frame = wanted.fitInside(start.size)
  }

  static open(start: CropStart): CropDraft {
    const { savedFrame, size } = start
    return new CropDraft(start, savedFrame ? CropFrame.from(savedFrame) : CropFrame.cover(size))
  }

  /** Null when the frame has none of the shapes. */
  get shape(): CropShape | null {
    return CropShape.find(this.frame, this.start.size)
  }

  get orientation(): FrameOrientation {
    return this.shape?.orientation ?? (this.frame.aspect >= 1 ? 'landscape' : 'portrait')
  }

  get isSquare(): boolean {
    return this.shape?.isSquare(this.start.size) ?? false
  }

  get isChanged(): boolean {
    return !this.frame.isSameAs(this.reset().frame)
  }

  /** Whether saving makes a new photo. */
  get makesNewPhoto(): boolean {
    return this.start.isLivePhoto || this.frame.tilt !== 0
  }

  /** The least width, in the photo's pixels, that zooming in may reach. */
  get smallestWidth(): number {
    const { width, height } = this.start.size
    const least = Math.max(
      Math.min(LEAST_PIXELS, width),
      Math.min(LEAST_PIXELS, height) * this.frame.aspect,
    )
    return Math.min(least, this.largestWidth)
  }

  get largestWidth(): number {
    const { width, height } = this.start.size
    // Wider than any frame that fits, so that fitting it finds the widest.
    return this.frame
      .setWidth((width + height) * Math.max(1, this.frame.aspect))
      .fitInside({ width, height }).width
  }

  /** The very same draft for the frame shown, which react-easy-crop also reports. */
  setFrame(frame: CropFrame): CropDraft {
    const changed = new CropDraft(this.start, frame)
    return changed.frame.isSameAs(this.frame) ? this : changed
  }

  /** Held within 45 degrees either way, and rounded to a tenth. */
  setTilt(tilt: number): CropDraft {
    const held = Math.min(Math.max(tilt, -MOST_TILT), MOST_TILT)
    return new CropDraft(this.start, this.wanted.setTilt(Math.round(held * 10) / 10))
  }

  tiltBy(degrees: number): CropDraft {
    return this.setTilt(this.frame.tilt + degrees)
  }

  chooseShape(name: ShapeName): CropDraft {
    return this.reshape(new CropShape(name, this.orientation).getAspect(this.start.size))
  }

  chooseOrientation(orientation: FrameOrientation): CropDraft {
    return orientation === this.orientation ? this : this.reshape(1 / this.frame.aspect)
  }

  zoomBy(factor: number): CropDraft {
    const width = Math.max(this.frame.width / factor, this.smallestWidth)
    return this.setFrame(this.frame.setWidth(Math.min(width, this.largestWidth)))
  }

  reset(): CropDraft {
    return CropDraft.open(this.start)
  }

  private reshape(aspect: number): CropDraft {
    return new CropDraft(this.start, this.frame.reshape(aspect, this.start.size))
  }
}
