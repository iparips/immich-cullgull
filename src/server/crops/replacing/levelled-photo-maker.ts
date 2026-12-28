import type { CropFrame } from '../../../cropping'
import type { ImageReader } from '../../../immich'
import { LevelledFile, type LevelledPhoto } from '../../../levelling'
import { CULL_TAG, PICK_TAG } from '../../mark-tags'
import { CropRefusal } from '../crop-refusal'
import type { CropSource } from '../crop-source-reader'

const NO_FULL_SIZE =
  'Immich has no full-size picture of this photo, so levelling it would lose detail. ' +
  'In Immich, switch on "Enable full-size image generation" under Administration, Settings, ' +
  'Image Settings. Then open the photo there and choose "Refresh thumbnails".'

export class LevelledPhotoMaker {
  constructor(private readonly imageReader: ImageReader) {}

  /** Throws CropRefusal when Immich has no full-size picture. */
  async make({ details, wholeSize, turn }: CropSource, frame: CropFrame): Promise<LevelledPhoto> {
    const { id, isEdited } = details.photo
    const picture = await this.imageReader.readWholePicture(id, isEdited)
    if (!picture) throw new CropRefusal(NO_FULL_SIZE)
    const level = { picture, wholeSize, turn, frame }
    return LevelledFile.make(details, level, [PICK_TAG, CULL_TAG])
  }
}
