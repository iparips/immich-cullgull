import { Poller } from '../../../../shared/concurrency'
import type { AssetReader, AssetTrasher, AssetUploader } from '../../../immich'
import type { AssetDetails } from '../../../immich/models/asset-details'
import type { LevelledPhoto } from '../../../levelling'
import type { Photo } from '../../../../shared/wire/models/photo'
import { CropRefusal } from '../crop-refusal'

const LIMIT_MS = 60_000

/**
 * Uploads the photo made of a levelled one, reads it back, and moves it to the trash.
 *
 * Externals:
 * - Immich API: reads, writes
 */
export class NewPhotoRepository {
  constructor(
    private readonly uploader: AssetUploader,
    private readonly assetReader: AssetReader,
    private readonly assetTrasher: AssetTrasher,
  ) {}

  upload(levelled: LevelledPhoto, { photo }: AssetDetails): Promise<string> {
    const { takenAt, isFavourite } = photo
    return this.uploader.upload({ ...levelled, takenAt, isFavourite })
  }

  /** Throws CropRefusal after 60 seconds, and when it has another owner than the original. */
  async waitUntilRead(photoId: string, original: AssetDetails): Promise<AssetDetails> {
    const details = await new Poller(LIMIT_MS).poll(
      () => this.assetReader.read(photoId),
      ({ isReady }) => isReady,
    )
    if (!details.isReady) {
      throw new CropRefusal(
        'Immich has not finished reading the new photo, so the original is unchanged. Try again in a moment.',
      )
    }
    if (details.ownerId === original.ownerId) return details
    throw new CropRefusal('This photo belongs to someone else, so it cannot be replaced.')
  }

  /** What to add to the message: nothing, or that the photo is still in Immich. */
  async discard(photoId: string, fileName: string): Promise<string> {
    try {
      await this.requireTrash()
      await this.assetTrasher.trash([photoId])
      return ''
    } catch {
      return `${fileName} was uploaded and is still in Immich.`
    }
  }

  /** Throws CropRefusal when Immich's trash is off, since the photo would be lost for good. */
  async requireTrash(): Promise<void> {
    if (await this.assetTrasher.isTrashOn()) return
    throw new CropRefusal("Immich's trash is turned off, so the crop was not undone.")
  }

  trash(photoId: string): Promise<void> {
    return this.assetTrasher.trash([photoId])
  }

  async read(photoId: string): Promise<Photo> {
    return (await this.assetReader.read(photoId)).photo
  }
}
