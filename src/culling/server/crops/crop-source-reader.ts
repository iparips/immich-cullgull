import { PhotoTurn } from '../../cropping'
import type { AssetReader, EditRepository } from '../../immich'
import type { AssetDetails } from '../../immich/models/asset-details'
import type { PictureSize } from '../../wire/models/crops/crop-start'
import type { PhotoEdit } from '../../wire/models/crops/photo-edit'
import { CropRefusal } from './crop-refusal'

/** A photo as Immich has it before a crop. */
export interface CropSource {
  details: AssetDetails
  wholeSize: PictureSize
  edits: readonly PhotoEdit[]
  turn: PhotoTurn
}

/**
 * Reads a photo as Immich has it before a crop, and refuses one that cannot be cropped.
 *
 * Externals:
 * - Immich API: reads
 */
export class CropSourceReader {
  constructor(
    private readonly assetReader: AssetReader,
    private readonly editRepository: EditRepository,
  ) {}

  /** Throws CropRefusal for a photo that cannot be cropped. */
  async read(photoId: string): Promise<CropSource> {
    const details = await this.assetReader.read(photoId)
    const { wholeSize, isUncroppable, isTrashed, photo } = details
    if (isTrashed) throw new CropRefusal("This photo is in Immich's trash.")
    if (isUncroppable) {
      throw new CropRefusal('This page cannot crop an animation or a 360 degree photo.')
    }
    if (!wholeSize) {
      throw new CropRefusal("Immich does not know this photo's size, so it cannot be cropped.")
    }
    // An unedited one needs no asset.edit.get, which the key may lack.
    const edits = photo.isEdited ? await this.editRepository.read(photoId) : []
    return { details, wholeSize, edits, turn: PhotoTurn.build(edits) }
  }
}
