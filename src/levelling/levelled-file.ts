import type { AssetDetails } from '../immich/models/asset-details'
import { CroppedName } from './cropped-name'
import { DetailsXmp } from './details-xmp'
import { type LevelRequest, PhotoLeveller } from './photo-leveller'

export interface LevelledPhoto {
  fileName: string
  jpeg: Uint8Array
}

export class LevelledFile {
  /** Leaves these tags out of the file. */
  static async make(
    details: AssetDetails,
    level: Omit<LevelRequest, 'xmp'>,
    omittedTags: readonly string[],
  ): Promise<LevelledPhoto> {
    const tags = details.tags.filter((tag) => !omittedTags.includes(tag))
    const xmp = DetailsXmp.build(details, tags, crypto.randomUUID())
    return {
      fileName: CroppedName.build(details.photo.fileName),
      jpeg: await PhotoLeveller.level({ ...level, xmp }),
    }
  }
}
