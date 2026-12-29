import type { PictureSize, PixelArea, Turn } from '../wire/models/crops/crop-start'
import type { PhotoEdit } from '../wire/models/crops/photo-edit'

type Degrees = Turn['degrees']

const FULL_TURN = 360

/** Turns an area clockwise with its photo, whose size is the one before the turn. */
const TURN_FNS: Record<Degrees, (area: PixelArea, size: PictureSize) => PixelArea> = {
  0: (area) => area,
  90: ({ x, y, width, height }, size) => ({
    x: size.height - y - height,
    y: x,
    width: height,
    height: width,
  }),
  180: ({ x, y, width, height }, size) => ({
    x: size.width - x - width,
    y: size.height - y - height,
    width,
    height,
  }),
  270: ({ x, y, width, height }, size) => ({
    x: y,
    y: size.width - x - width,
    width: height,
    height: width,
  }),
}

/** Every turn and flip Immich holds for a photo, as one flip and one turn. */
export class PhotoTurn implements Turn {
  constructor(
    readonly isMirrored: boolean,
    readonly degrees: Degrees,
  ) {}

  static build(edits: readonly PhotoEdit[]): PhotoTurn {
    return edits.reduce((turn, edit) => turn.add(edit), new PhotoTurn(false, 0))
  }

  /** Its own opposite: from the whole photo's size to the turned one's, and back. */
  turnSize({ width, height }: PictureSize): PictureSize {
    const isOnItsSide = this.degrees === 90 || this.degrees === 270
    return isOnItsSide ? { width: height, height: width } : { width, height }
  }

  turnArea(area: PixelArea, wholeSize: PictureSize): PixelArea {
    return TURN_FNS[this.degrees](this.flipArea(area, wholeSize), wholeSize)
  }

  /** Undoes turnArea. */
  unturnArea(area: PixelArea, wholeSize: PictureSize): PixelArea {
    const back = PhotoTurn.normalise(-this.degrees)
    return this.flipArea(TURN_FNS[back](area, this.turnSize(wholeSize)), wholeSize)
  }

  private add(edit: PhotoEdit): PhotoTurn {
    if (edit.action === 'rotate') return this.rotate(edit.parameters.angle)
    if (edit.action === 'mirror') return this.flip(edit.parameters.axis === 'vertical')
    return this
  }

  private rotate(angle: number): PhotoTurn {
    return new PhotoTurn(this.isMirrored, PhotoTurn.normalise(this.degrees + angle))
  }

  /** A flip reverses the turn before it. One up and down is one across and half a turn. */
  private flip(isUpAndDown: boolean): PhotoTurn {
    const halfTurn = isUpAndDown ? 180 : 0
    return new PhotoTurn(!this.isMirrored, PhotoTurn.normalise(halfTurn - this.degrees))
  }

  private flipArea(area: PixelArea, { width }: PictureSize): PixelArea {
    return this.isMirrored ? { ...area, x: width - area.x - area.width } : area
  }

  private static normalise(degrees: number): Degrees {
    return (((degrees % FULL_TURN) + FULL_TURN) % FULL_TURN) as Degrees
  }
}
