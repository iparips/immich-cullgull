import type { ArchiveRepository } from '../../immich'
import type { MarkRepository } from '../mark-repository'
import { BatchMover } from './batch-mover'
import { MovedPhotos } from './moved-photos'

/**
 * Archives photos, then removes the culls they no longer need.
 *
 * Externals:
 * - Immich API: reads, writes
 */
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
    const cullFailure = await this.removeCulls(movedIds)
    return new MovedPhotos(movedIds, failure ?? cullFailure)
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
  private async removeCulls(photoIds: string[]): Promise<string | null> {
    try {
      await BatchMover.sendAll(photoIds, (batch) => this.markRepository.removeCulls(batch))
      return null
    } catch (error) {
      return `The culls could not be removed. ${(error as Error).message}`
    }
  }
}
