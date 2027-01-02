import type { PageApi } from '../../../page-api'
import type { CullSessionRepository } from '../cull-session-repository'
import type { AlbumReloader } from '../moves/album-reloader'
import { MoveReport } from '../moves/move-report'
import type { PhotoMove } from '../moves/photo-move'

/**
 * Undoes one move of photos to the trash or the archive, then reads the album again.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 * - Browser localStorage: writes
 */
export class PhotoMoveUndoer {
  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
    private readonly albumReloader: AlbumReloader,
  ) {}

  async undo(move: PhotoMove): Promise<void> {
    this.sessionRepository.change({ isMoving: true, message: null })
    try {
      await this.api.undo(move)
      const message = MoveReport.describeUndo(move)
      const history = this.sessionRepository.get().history.dropFrom(move)
      this.sessionRepository.change({ history })
      this.sessionRepository.addToMessage(message)
    } catch (error) {
      const message = `The photos could not all be put back. ${(error as Error).message}`
      this.sessionRepository.addToMessage(message)
    }
    await this.albumReloader.reload()
  }
}
