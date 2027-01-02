import type { AddableAlbumReader, AlbumWriter } from '../../../immich'
import { ImmichError } from '../../../../shared/immich'
import type { AssetDetails } from '../../../immich/models/asset-details'
import type { PhotoIdRepository } from '../../../photo-ids'
import type { NamedAlbum } from '../../../../shared/wire/models/album-summary'
import type { PhotoMark } from '../../../wire/models/photo-mark'
import { PhotoAnswers } from '../../album-adds/photo-answers'
import type { MarkRepository } from '../../mark-repository'
import { CropRefusal } from '../crop-refusal'

const GONE_STATUSES: readonly (number | null)[] = [400, 404]

/**
 * Gives a new photo what the original has beside its file.
 *
 * Externals:
 * - Immich API: reads, writes
 * - State folder: reads, writes
 */
export class DetailsCopier {
  constructor(
    private readonly addableAlbumReader: AddableAlbumReader,
    private readonly albumWriter: AlbumWriter,
    private readonly markRepository: MarkRepository,
    private readonly lookedAtRepository: PhotoIdRepository,
  ) {}

  /** Returns the albums joined. Throws CropRefusal when one refuses the photo. */
  async copy(original: AssetDetails, newId: string, mark: PhotoMark): Promise<NamedAlbum[]> {
    const { photo, ownerId } = original
    const albums = await this.addableAlbumReader.listAddableOf(photo.id, ownerId)
    await Promise.all(albums.map((album) => this.join(album, newId)))
    // A cull is not copied, since the user is keeping this photo.
    await this.markRepository.setMark(newId, mark === 'picked' ? 'picked' : 'none')
    const lookedAtIds = await this.lookedAtRepository.readAll()
    if (lookedAtIds.has(photo.id)) await this.lookedAtRepository.add([newId])
    return albums
  }

  private async join({ id, name }: NamedAlbum, newId: string): Promise<void> {
    const refusal = new CropRefusal(
      `${name} did not take the new photo, so the original is unchanged.`,
    )
    const answers = await this.albumWriter.addPhotos(id, [newId]).catch((error: unknown) => {
      const isGone = error instanceof ImmichError && GONE_STATUSES.includes(error.status)
      throw isGone ? refusal : error
    })
    if (new PhotoAnswers(answers, 'duplicate').countRefusals().length > 0) throw refusal
  }
}
