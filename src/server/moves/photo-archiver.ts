import type { ArchiveRepository } from '../../immich'
import type { MarkRepository } from '../mark-repository'
import { BatchMover } from './batch-mover'
import { MovedPhotos } from './moved-photos'

/** Archives photos, then removes the marks they no longer need. */
export class PhotoArchiver {
  constructor(
    private readonly archiveRepository: ArchiveRepository,
    private readonly markRepository: MarkRepository,
  ) {}

  async archive(albumId: string, photoIds: string[]): Promise<MovedPhotos> {
    const { movedIds, failure } = await BatchMover.move(
      photoIds,
      (batch) => this.archiveRepository.archive(batch),
      () => this.readIdsNowArchived(albumId, photoIds),
    )
    const markFailure = await this.removeMarks(movedIds)
    return new MovedPhotos(movedIds, failure ?? markFailure)
  }

  /** Throws at the first batch Immich refuses. Unarchiving them all again is safe. */
  unarchive(photoIds: readonly string[]): Promise<void> {
    return BatchMover.sendAll(photoIds, (batch) => this.archiveRepository.unarchive(batch))
  }

  private async readIdsNowArchived(albumId: string, photoIds: string[]): Promise<string[]> {
    const archivedIds = new Set(await this.archiveRepository.readArchivedIds(albumId))
    return photoIds.filter((id) => archivedIds.has(id))
  }

  /** Null when removed, or else why not. */
  private async removeMarks(photoIds: string[]): Promise<string | null> {
    try {
      await BatchMover.sendAll(photoIds, (batch) => this.markRepository.removeArchivedMarks(batch))
      return null
    } catch (error) {
      return `The marks could not be removed. ${(error as Error).message}`
    }
  }
}
