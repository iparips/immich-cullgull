import type { CropFrame } from '../../../cropping'
import type { CropStart, PictureSize } from '../../../wire/models/crops/crop-start'
import type { CropDraft } from './crop-draft'

export interface Point {
  x: number
  y: number
}

/** Clockwise on the screen. */
export const rotate = ({ x, y }: Point, degrees: number): Point => {
  const radians = (degrees * Math.PI) / 180
  const [cos, sin] = [Math.cos(radians), Math.sin(radians)]
  return { x: x * cos - y * sin, y: x * sin + y * cos }
}

/** Between the frame, in the photo's pixels, and react-easy-crop, in the screen's. */
export class CropPlacement {
  /** media is the image at zoom 1, before its turn. frameSize is the frame on the screen. */
  constructor(
    private readonly start: CropStart,
    private readonly media: PictureSize,
    private readonly frameSize: PictureSize,
  ) {}

  /** All that react-easy-crop needs to show the draft. */
  place(draft: CropDraft) {
    const { frame } = draft
    return {
      crop: this.getCrop(frame),
      zoom: this.getZoom(frame),
      ...this.getZoomRange(draft),
      transform: this.getTransform(frame),
    }
  }

  /** How far the photo's centre lies from the frame's. */
  private getCrop(frame: CropFrame): Point {
    const { width, height } = this.start.size
    const scale = this.frameSize.width / frame.width
    const offset = {
      x: (width / 2 - frame.centreX) * scale,
      y: (height / 2 - frame.centreY) * scale,
    }
    return rotate(offset, frame.tilt)
  }

  private getZoom({ width }: Pick<CropFrame, 'width'>): number {
    return ((this.frameSize.width / width) * this.widthBeforeTurn) / this.media.width
  }

  /** How far the frame shown can zoom out and in. */
  private getZoomRange({ largestWidth, smallestWidth }: CropDraft): {
    minZoom: number
    maxZoom: number
  } {
    return {
      minZoom: this.getZoom({ width: largestWidth }),
      maxZoom: this.getZoom({ width: smallestWidth }),
    }
  }

  private getTransform(frame: CropFrame): string {
    const { x, y } = this.getCrop(frame)
    const { isMirrored, degrees } = this.start.turn
    const flip = isMirrored ? ' scaleX(-1)' : ''
    const turn = `rotate(${degrees + frame.tilt}deg)`
    return `translate(${x}px, ${y}px) ${turn}${flip} scale(${this.getZoom(frame)})`
  }

  /** Where the user dragged the photo to. Takes the frame shown. */
  drag(frame: CropFrame, crop: Point): CropFrame {
    const { width, height } = this.start.size
    const scale = this.frameSize.width / frame.width
    const offset = rotate(crop, -frame.tilt)
    return frame.moveTo(width / 2 - offset.x / scale, height / 2 - offset.y / scale)
  }

  /** At the crop that the library reports, which keeps what is under the pointer in place. */
  zoom(frame: CropFrame, crop: Point, zoom: number): CropFrame {
    return this.drag(frame.setWidth((frame.width * this.getZoom(frame)) / zoom), crop)
  }

  private get widthBeforeTurn(): number {
    const { size, turn } = this.start
    return turn.degrees === 90 || turn.degrees === 270 ? size.height : size.width
  }
}
