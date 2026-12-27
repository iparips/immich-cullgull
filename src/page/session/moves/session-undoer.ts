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
    const { lastMove, isMoving, hasUnsavedMarks } = this.sessionRepository.get()
    if (isMoving || hasUnsavedMarks || lastMove === null) return
    this.sessionRepository.change({ isMoving: true, message: null })
    try {
      await this.api.undo(lastMove)
      const message = MoveReport.describeUndo(lastMove)
      this.sessionRepository.change({ lastMove: null, message })
    } catch (error) {
      const message = `The photos could not all be put back. ${(error as Error).message}`
      this.sessionRepository.change({ message })
    }
    await this.albumReloader.reload()
  }
}
