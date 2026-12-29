import type { CropFrame } from '../cropping'
import type { PictureSize, PixelArea } from '../wire/models/crops/crop-start'

const holdWithin = (value: number, most: number) => Math.min(Math.max(value, 0), most)

/** The upright box around a tilted photo, which sharp cuts the frame out of. */
export class TiltedCanvas {
  private readonly cos: number
  private readonly sin: number
  private readonly width: number
  private readonly height: number

  constructor(
    private readonly photo: PictureSize,
    tilt: number,
  ) {
    const radians = (tilt * Math.PI) / 180
    this.cos = Math.cos(radians)
    this.sin = Math.sin(radians)
    const [cos, sin] = [Math.abs(this.cos), Math.abs(this.sin)]
    this.width = Math.round(photo.width * cos + photo.height * sin)
    this.height = Math.round(photo.width * sin + photo.height * cos)
  }

  /** One pixel smaller on each side, so that no blended edge shows. */
  getArea(frame: CropFrame): PixelArea {
    const width = Math.max(1, Math.floor(frame.width) - 2)
    const height = Math.max(1, Math.floor(frame.height) - 2)
    const x = frame.centreX - this.photo.width / 2
    const y = frame.centreY - this.photo.height / 2
    const left = this.width / 2 + x * this.cos - y * this.sin - width / 2
    const top = this.height / 2 + x * this.sin + y * this.cos - height / 2
    return {
      x: holdWithin(Math.floor(left), this.width - width),
      y: holdWithin(Math.floor(top), this.height - height),
      width,
      height,
    }
  }
}
