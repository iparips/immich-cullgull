import type { UndoRequest } from '../../wire/models/move-requests'
import type { MarkRepository } from '../mark-repository'
import { BatchMover } from './batch-mover'
import type { PhotoArchiver } from './photo-archiver'
import type { PhotoTrasher } from './photo-trasher'

/**
 * Brings back photos that were trashed or archived, with their culls.
 *
 * Externals:
 * - Immich API: writes
 */
export class MoveUndoer {
  constructor(
    private readonly photoTrasher: PhotoTrasher,
    private readonly markRepository: MarkRepository,
    private readonly photoArchiver: PhotoArchiver,
  ) {}

  /**
   * Throws at the first failure, and undoing it all again is safe. A photo leaves the archive only
   * once its cull is back, so that no cull goes missing unnoticed.
   */
  async undo({ trashedIds, archivedIds, culledIds }: UndoRequest): Promise<void> {
    await this.photoTrasher.restore(trashedIds)
    await BatchMover.sendAll(culledIds, (batch) => this.markRepository.restoreCulls(batch))
    await this.photoArchiver.unarchive(archivedIds)
  }
}
