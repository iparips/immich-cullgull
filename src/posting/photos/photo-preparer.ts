import sharp, { type Sharp } from 'sharp'
import { ImmichError, type ImageReader } from '../../shared/immich'
import type { CameraDetails } from '../immich/models/camera-details'
import type { FoundPhoto } from '../immich/models/found-photo'
import { PostingRefusal } from '../models/posting-refusal'
import { CameraExif } from './camera-exif'

const QUALITIES = [90, 80, 70, 60]

/**
 * Makes the JPEG to send from Immich's preview, small enough for the server.
 *
 * Externals:
 * - Immich API: reads
 */
export class PhotoPreparer {
  constructor(private readonly imageReader: ImageReader) {}

  /** Throws PostingRefusal when quality 60 is still over maxBytes, and ImmichError when there is no preview. */
  async prepare(photo: FoundPhoto, maxBytes: number): Promise<Buffer> {
    const picture = PhotoPreparer.clean(await this.readPreview(photo), photo.camera)
    const jpeg = await PhotoPreparer.compress(picture, maxBytes, QUALITIES)
    if (jpeg !== null) return jpeg
    throw new PostingRefusal(
      `${photo.fileName} is too large for this server, even at the lowest quality.`,
    )
  }

  private async readPreview({ assetId, fileName, isEdited }: FoundPhoto): Promise<ArrayBuffer> {
    const { signal } = new AbortController()
    const response = await this.imageReader
      .readImage(assetId, 'preview', isEdited, signal)
      .catch((error: unknown) =>
        ImmichError.throwExplained(error, {
          404: `Immich has no preview of ${fileName} yet. Reload the page in a while.`,
        }),
      )
    return response.arrayBuffer()
  }

  /** sharp drops everything in the file that is not asked for here. */
  private static clean(preview: ArrayBuffer, camera: CameraDetails): Sharp {
    const picture = sharp(preview).autoOrient().withIccProfile('srgb')
    const exif = CameraExif.build(camera)
    return exif === null ? picture : picture.withExif(exif)
  }

  /** The first that fits, or null when none does. */
  private static async compress(
    picture: Sharp,
    maxBytes: number,
    [quality, ...lower]: readonly number[],
  ): Promise<Buffer | null> {
    const jpeg = await picture.clone().jpeg({ quality }).toBuffer()
    if (jpeg.length <= maxBytes) return jpeg
    return lower.length === 0 ? null : PhotoPreparer.compress(picture, maxBytes, lower)
  }
}
