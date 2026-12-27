import type { UndoRequest } from '../../wire/models/move-requests'
import type { MarkRepository } from '../mark-repository'
import { BatchMover } from './batch-mover'
import type { PhotoArchiver } from './photo-archiver'
import type { PhotoTrasher } from './photo-trasher'

export class MoveUndoer {
  constructor(
    private readonly photoTrasher: PhotoTrasher,
    private readonly markRepository: MarkRepository,
    private readonly photoArchiver: PhotoArchiver,
  ) {}

  /**
   * Throws at the first failure, and undoing it all again is safe. A photo leaves the archive only
   * once its mark is back, so that no mark goes missing unnoticed.
   */
  async undo({ trashedIds, archivedIds, culledIds, toArchiveIds }: UndoRequest): Promise<void> {
    await this.photoTrasher.restore(trashedIds)
    await this.restoreMarks(culledIds, 'culled')
    await this.restoreMarks(toArchiveIds, 'to-archive')
    await this.photoArchiver.unarchive(archivedIds)
  }

  private restoreMarks(photoIds: readonly string[], mark: 'culled' | 'to-archive'): Promise<void> {
    return BatchMover.sendAll(photoIds, (batch) => this.markRepository.restoreMark(batch, mark))
  }
}
