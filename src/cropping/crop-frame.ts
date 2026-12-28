import type { CropFrameValues, PictureSize, PixelArea } from '../wire/models/crops/crop-start'

const SAME_LENGTH_PIXELS = 0.5
const SAME_TILT_DEGREES = 0.05

const hold = (value: number, least: number, most: number) => Math.min(Math.max(value, least), most)

export class CropFrame implements CropFrameValues {
  readonly width: number
  readonly height: number

  constructor(
    readonly centreX: number,
    readonly centreY: number,
    { width, height }: PictureSize,
    readonly tilt: number,
  ) {
    this.width = width
    this.height = height
  }

  static from({ centreX, centreY, tilt, ...size }: CropFrameValues): CropFrame {
    return new CropFrame(centreX, centreY, size, tilt)
  }

  static fromArea({ x, y, width, height }: PixelArea): CropFrame {
    return new CropFrame(x + width / 2, y + height / 2, { width, height }, 0)
  }

  /** The whole of an untilted photo. */
  static cover(photo: PictureSize): CropFrame {
    return CropFrame.fromArea({ x: 0, y: 0, ...photo })
  }

  get aspect(): number {
    return this.width / this.height
  }

  moveTo(centreX: number, centreY: number): CropFrame {
    return new CropFrame(centreX, centreY, this, this.tilt)
  }

  setTilt(tilt: number): CropFrame {
    return new CropFrame(this.centreX, this.centreY, this, tilt)
  }

  /** Keeps the centre and the shape. */
  setWidth(width: number): CropFrame {
    return this.resize({ width, height: width / this.aspect })
  }

  /** Keeps the centre, and is as large as the photo allows once fitted. */
  reshape(aspect: number, photo: PictureSize): CropFrame {
    const width = Math.min(photo.width, photo.height * aspect)
    return this.resize({ width, height: width / aspect })
  }

  /** For a picture of another size than Immich gives. */
  scale(factor: number): CropFrame {
    const size = { width: this.width * factor, height: this.height * factor }
    return new CropFrame(this.centreX * factor, this.centreY * factor, size, this.tilt)
  }

  /** Shrinks and moves it until no corner lies outside the photo. */
  fitInside(photo: PictureSize): CropFrame {
    const reach = this.getReach()
    const shrink = Math.min(1, photo.width / 2 / reach.x, photo.height / 2 / reach.y)
    const [x, y] = [reach.x * shrink, reach.y * shrink]
    const size = { width: this.width * shrink, height: this.height * shrink }
    return new CropFrame(
      hold(this.centreX, x, photo.width - x),
      hold(this.centreY, y, photo.height - y),
      size,
      this.tilt,
    )
  }

  /** Whole pixels within the photo. Only for a frame without a tilt. */
  toArea(photo: PictureSize): PixelArea {
    const width = hold(Math.round(this.width), 1, photo.width)
    const height = hold(Math.round(this.height), 1, photo.height)
    return {
      x: hold(Math.round(this.centreX - this.width / 2), 0, photo.width - width),
      y: hold(Math.round(this.centreY - this.height / 2), 0, photo.height - height),
      width,
      height,
    }
  }

  /** To within half a pixel, and a twentieth of a degree. */
  isSameAs(other: CropFrame): boolean {
    const lengths = [
      this.centreX - other.centreX,
      this.centreY - other.centreY,
      this.width - other.width,
      this.height - other.height,
    ]
    const isTiltSame = Math.abs(this.tilt - other.tilt) <= SAME_TILT_DEGREES
    return isTiltSame && lengths.every((length) => Math.abs(length) <= SAME_LENGTH_PIXELS)
  }

  private resize(size: PictureSize): CropFrame {
    return new CropFrame(this.centreX, this.centreY, size, this.tilt)
  }

  /** How far it reaches from its centre along the photo's width and height. */
  private getReach(): { x: number; y: number } {
    const radians = (this.tilt * Math.PI) / 180
    const [cos, sin] = [Math.abs(Math.cos(radians)), Math.abs(Math.sin(radians))]
    return {
      x: (this.width * cos + this.height * sin) / 2,
      y: (this.width * sin + this.height * cos) / 2,
    }
  }
}
