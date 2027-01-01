import type { Exif } from 'sharp'
import type { CameraDetails } from '../immich/models/camera-details'

const FRACTION = /^\d+\/[1-9]\d*$/
const PLAIN_NUMBER = /^\d+(?:\.\d+)?$/

type Fields = Record<string, string>

export class CameraExif {
  /** For sharp's withExif. Null when Immich knows none of the six details. */
  static build(camera: CameraDetails): Exif | null {
    const IFD0 = CameraExif.keepKnown({
      Make: CameraExif.writeText(camera.make),
      Model: CameraExif.writeText(camera.model),
    })
    const IFD2 = CameraExif.keepKnown({
      LensModel: CameraExif.writeText(camera.lensModel),
      FNumber: CameraExif.writeFraction(camera.fNumber, 100),
      ExposureTime: CameraExif.writeExposure(camera.exposureTime),
      ISOSpeedRatings: camera.iso ? String(camera.iso) : null,
      FocalLength: CameraExif.writeFraction(camera.focalLength, 100),
    })
    const isKnown = Object.keys({ ...IFD0, ...IFD2 }).length > 0
    return isKnown ? { IFD0, IFD2 } : null
  }

  private static keepKnown(fields: Record<string, string | null>): Fields {
    return Object.fromEntries(
      Object.entries(fields).filter((field): field is [string, string] => Boolean(field[1])),
    )
  }

  /** libvips takes a last part in brackets for a note of its own and drops it, so it is given one. */
  private static writeText(text: string | null): string | null {
    return text?.endsWith(')') ? `${text} ()` : text
  }

  private static writeExposure(exposureTime: string | null): string | null {
    if (exposureTime === null || FRACTION.test(exposureTime)) return exposureTime
    const isNumber = PLAIN_NUMBER.test(exposureTime)
    return isNumber ? CameraExif.writeFraction(Number(exposureTime), 1000) : null
  }

  private static writeFraction(value: number | null, denominator: number): string | null {
    return value ? `${Math.round(value * denominator)}/${denominator}` : null
  }
}
