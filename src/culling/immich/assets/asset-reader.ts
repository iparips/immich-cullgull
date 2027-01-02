import type { PictureSize } from '../../wire/models/crops/crop-start'
import { type FoundAsset, type ImmichRequestSender, PhotoBuilder } from '../../../shared/immich'
import type { AssetDetails, AssetExif } from '../models/asset-details'

const UNCROPPABLE_TYPES = ['image/gif', 'image/svg+xml']
/** Those that lie on their side. Immich writes the last two for some files. */
const SIDEWAYS_ORIENTATIONS = ['5', '6', '7', '8', '90', '-90']

interface ReadExif extends AssetExif {
  exifImageWidth: number | null
  exifImageHeight: number | null
  orientation: string | null
  projectionType: string | null
}

type ReadAsset = Omit<FoundAsset, 'exifInfo'> & {
  originalMimeType?: string
  livePhotoVideoId?: string | null
  ownerId: string
  isArchived: boolean
  isTrashed: boolean
  localDateTime: string
  tags?: { value: string }[]
  exifInfo: NonNullable<FoundAsset['exifInfo']> & ReadExif
}

/**
 * Reads what a crop needs to know of one photo.
 *
 * Externals:
 * - Immich API: reads
 */
export class AssetReader {
  constructor(private readonly sender: ImmichRequestSender) {}

  async read(photoId: string): Promise<AssetDetails> {
    const asset = await this.sender.sendJson<ReadAsset>('GET', `/api/assets/${photoId}`)
    return {
      photo: PhotoBuilder.build(asset),
      wholeSize: AssetReader.readWholeSize(asset.exifInfo),
      updatedAt: asset.updatedAt,
      isLivePhoto: Boolean(asset.livePhotoVideoId),
      isArchived: asset.isArchived,
      isTrashed: asset.isTrashed,
      // Immich reads the details first, and draws the pictures last.
      isReady: asset.thumbhash !== null,
      ownerId: asset.ownerId,
      isUncroppable: AssetReader.isUncroppable(asset),
      localTakenAt: asset.localDateTime,
      exif: AssetReader.pickExif(asset.exifInfo),
      tags: (asset.tags ?? []).map(({ value }) => value),
    }
  }

  private static pickExif(exif: ReadExif): AssetExif {
    const { make, model, lensModel, fNumber, focalLength, iso, exposureTime } = exif
    const { latitude, longitude, description, rating, timeZone } = exif
    return {
      ...{ make, model, lensModel, fNumber, focalLength, iso, exposureTime },
      ...{ latitude, longitude, description, rating, timeZone },
    }
  }

  private static readWholeSize(exif: ReadExif): PictureSize | null {
    const { exifImageWidth: width, exifImageHeight: height, orientation } = exif
    if (!width || !height) return null
    const isOnItsSide = SIDEWAYS_ORIENTATIONS.includes(String(orientation))
    return isOnItsSide ? { width: height, height: width } : { width, height }
  }

  /** What Immich would refuse to edit, but for a live photo. */
  private static isUncroppable({ originalMimeType, originalFileName, exifInfo }: ReadAsset) {
    return (
      UNCROPPABLE_TYPES.includes(originalMimeType ?? '') ||
      exifInfo.projectionType === 'EQUIRECTANGULAR' ||
      originalFileName.toLowerCase().endsWith('.insp')
    )
  }
}
