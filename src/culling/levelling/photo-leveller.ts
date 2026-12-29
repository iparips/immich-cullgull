import sharp, { type Sharp } from 'sharp'
import type { CropFrame, PhotoTurn } from '../cropping'
import type { PictureSize } from '../wire/models/crops/crop-start'
import { TiltedCanvas } from './tilted-canvas'

const JPEG_QUALITY = 95

export interface LevelRequest {
  picture: ArrayBuffer
  /** What the frame's pixels count in, before the turn. */
  wholeSize: PictureSize
  turn: PhotoTurn
  frame: CropFrame
  xmp: string
}

export class PhotoLeveller {
  /** A JPEG of what the frame holds. */
  static async level({ picture, wholeSize, turn, frame, xmp }: LevelRequest): Promise<Uint8Array> {
    const upright = (await sharp(picture).metadata()).autoOrient
    const scaled = frame.scale(upright.width / wholeSize.width)
    const area = new TiltedCanvas(turn.turnSize(upright), frame.tilt).getArea(scaled)
    return PhotoLeveller.turn(sharp(picture).autoOrient(), turn, frame.tilt)
      .extract({ left: area.x, top: area.y, width: area.width, height: area.height })
      .flatten({ background: 'white' })
      .keepIccProfile()
      .withXmp(xmp)
      .jpeg({ quality: JPEG_QUALITY, chromaSubsampling: '4:4:4' })
      .toBuffer()
  }

  /** sharp flips before it rotates, whatever the order here, but cuts first when nothing rotates. */
  private static turn(picture: Sharp, { isMirrored, degrees }: PhotoTurn, tilt: number): Sharp {
    const angle = degrees + tilt
    // The same as a flip from left to right.
    if (isMirrored && angle === 0) return picture.flip().rotate(180)
    return picture.flop(isMirrored).rotate(angle, { background: 'white' })
  }
}
