import type { AlbumWriter, ArchiveRepository, AssetReader } from '../../../immich'
import { ImmichError } from '../../../../shared/immich'
import type { NamedAlbum } from '../../../../shared/wire/models/album-summary'
import type { ReplacedOriginal } from '../../../wire/models/crops/crop-requests'
import { PhotoAnswers } from '../../album-adds/photo-answers'
import type { MarkRepository } from '../../mark-repository'
import { UnknownOutcome } from './unknown-outcome'

const GONE_STATUSES: readonly (number | null)[] = [400, 404]

/**
 * Puts an original away once another photo has taken its place, and brings it back.
 *
 * Externals:
 * - Immich API: reads, writes
 * - State folder: writes
 */
export class OriginalRetirer {
  constructor(
    private readonly archiveRepository: ArchiveRepository,
    private readonly markRepository: MarkRepository,
    private readonly albumWriter: AlbumWriter,
    private readonly assetReader: AssetReader,
  ) {}

  /** Throws while the original is unchanged. Afterwards returns what was left undone, or null. */
  async retire(photoId: string, albums: readonly NamedAlbum[]): Promise<string | null> {
    await this.archive(photoId)
    const reasons = [
      await OriginalRetirer.findFailure(this.markRepository.setMark(photoId, 'none')),
      ...(await Promise.all(albums.map((album) => this.leave(album, photoId)))),
    ].filter((reason) => reason !== null)
    if (reasons.length === 0) return null
    return `The original is archived, but not all of it was tidied up. ${reasons.join(' ')}`
  }

  /** Returns the albums it could not go back to, by name. Any other failure leaves it archived. */
  async reinstate({ photoId, albums, isFavourite, mark }: ReplacedOriginal): Promise<string[]> {
    const returned = await Promise.all(albums.map((album) => this.isBackIn(album, photoId)))
    await this.markRepository.setMark(photoId, mark)
    await this.archiveRepository.reinstate(photoId, isFavourite)
    return albums.filter((_, index) => !returned[index]).map(({ name }) => name)
  }

  /** Without an answer, Immich may have archived it all the same. */
  private async archive(photoId: string): Promise<void> {
    await this.archiveRepository.retire(photoId).catch(async (error: unknown) => {
      const isUnanswered = error instanceof ImmichError && error.status === null
      if (!isUnanswered || !(await this.isArchived(photoId))) throw error
    })
  }

  private async isArchived(photoId: string): Promise<boolean> {
    const details = await this.assetReader.read(photoId).catch(() => {
      throw new UnknownOutcome()
    })
    return details.isArchived
  }

  private async leave({ id, name }: NamedAlbum, photoId: string): Promise<string | null> {
    const failure = await OriginalRetirer.findFailure(
      this.albumWriter.removePhotos(id, [photoId]).then((answers) => {
        const refusals = new PhotoAnswers(answers, 'not_found').countRefusals()
        if (refusals.length > 0) throw new Error('Immich refused to take it out.')
      }),
    )
    return failure && `${name}: ${failure}`
  }

  private async isBackIn({ id }: NamedAlbum, photoId: string): Promise<boolean> {
    return this.albumWriter.addPhotos(id, [photoId]).then(
      (answers) => new PhotoAnswers(answers, 'duplicate').countRefusals().length === 0,
      (error: unknown) => {
        if (error instanceof ImmichError && GONE_STATUSES.includes(error.status)) return false
        throw error
      },
    )
  }

  private static findFailure(changing: Promise<void>): Promise<string | null> {
    return changing.then(
      () => null,
      (error: Error) => error.message,
    )
  }
}
