import type { CropFrame } from '../../../cropping'
import type {
  CropOutcome,
  ReplacedOriginal,
  UndoneCrop,
} from '../../../wire/models/crops/crop-requests'
import type { PhotoMark } from '../../../wire/models/photo-mark'
import { CropRefusal } from '../crop-refusal'
import type { CropSource } from '../crop-source-reader'
import type { DetailsCopier } from './details-copier'
import type { LevelledPhotoMaker } from './levelled-photo-maker'
import type { NewPhotoRepository } from './new-photo-repository'
import type { OriginalRetirer } from './original-retirer'
import { UnknownOutcome } from './unknown-outcome'

/**
 * Saves a crop as a new photo, which takes the original's place.
 *
 * Externals:
 * - Immich API: reads, writes
 * - State folder: reads, writes
 */
export class PhotoReplacer {
  constructor(
    private readonly maker: LevelledPhotoMaker,
    private readonly newPhotos: NewPhotoRepository,
    private readonly copier: DetailsCopier,
    private readonly retirer: OriginalRetirer,
  ) {}

  /** Changes the original only once the new photo has everything. */
  async save(source: CropSource, frame: CropFrame, mark: PhotoMark): Promise<CropOutcome> {
    const levelled = await this.maker.make(source, frame)
    const newId = await this.newPhotos.upload(levelled, source.details)
    try {
      return await this.replace(source, newId, mark)
    } catch (error) {
      throw await this.takeBack(newId, levelled.fileName, error as Error)
    }
  }

  async undo(newId: string, original: ReplacedOriginal): Promise<UndoneCrop> {
    await this.newPhotos.requireTrash()
    const closedAlbums = await this.retirer.reinstate(original)
    const failures = [
      ...(closedAlbums.length === 0
        ? []
        : [
            `Crop undone, but these albums did not take the original back: ${closedAlbums.join(', ')}.`,
          ]),
      ...(await this.trash(newId)),
    ]
    const photo = await this.newPhotos.read(original.photoId)
    return { photo, failure: failures.length === 0 ? null : failures.join(' ') }
  }

  private async replace(
    { details }: CropSource,
    newId: string,
    mark: PhotoMark,
  ): Promise<CropOutcome> {
    const { photo } = await this.newPhotos.waitUntilRead(newId, details)
    const albums = await this.copier.copy(details, newId, mark)
    const { id: photoId, isFavourite } = details.photo
    const failure = await this.retirer.retire(photoId, albums)
    const original = { photoId, albums, isFavourite, mark }
    return { photo, undo: { kind: 'replacement', original }, failure }
  }

  /** Returns what to throw. The new photo stays when the original may be archived already. */
  private async takeBack(newId: string, fileName: string, error: Error): Promise<Error> {
    const left =
      error instanceof UnknownOutcome
        ? `${fileName} was uploaded and is still in Immich.`
        : await this.newPhotos.discard(newId, fileName)
    return left === '' ? error : new CropRefusal(`${error.message} ${left}`)
  }

  private async trash(newId: string): Promise<string[]> {
    return this.newPhotos.trash(newId).then(
      () => [],
      (error: Error) => [
        `Crop undone, but the new photo could not be moved to Immich's trash. ${error.message}`,
      ],
    )
  }
}
