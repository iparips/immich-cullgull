import type { PageApi } from '../../../page-api'
import type { CullSessionRepository } from '../cull-session-repository'
import type { AlbumReloader } from './album-reloader'
import { MoveReport } from './move-report'

export class SessionUndoer {
  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
    private readonly albumReloader: AlbumReloader,
  ) {}

  /** Waits for unsaved marks, which reading the album again would lose. */
  async undo(): Promise<void> {
    const { moves, isMoving, hasUnsavedMarks } = this.sessionRepository.get()
    const move = moves.at(-1)
    if (isMoving || hasUnsavedMarks || !move) return
    this.sessionRepository.change({ isMoving: true, message: null })
    try {
      await this.api.undo(move)
      const message = MoveReport.describeUndo(move)
      this.sessionRepository.change({ moves: moves.slice(0, -1), message })
    } catch (error) {
      const message = `The photos could not all be put back. ${(error as Error).message}`
      this.sessionRepository.change({ message })
    }
    await this.albumReloader.reload()
  }
}
