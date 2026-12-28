import type { PageApi } from '../../../page-api'
import type { CullSessionRepository } from '../cull-session-repository'
import type { AlbumReloader } from '../moves/album-reloader'
import type { SessionCuller } from '../session-culler'
import { CullStep } from '../moves/cull-step'
import { MoveReport } from '../moves/move-report'
import type { PhotoMove } from '../moves/photo-move'

export class SessionUndoer {
  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
    private readonly albumReloader: AlbumReloader,
    private readonly culler: SessionCuller,
  ) {}

  async undo(): Promise<void> {
    const { history, state, isMoving, hasUnsavedMarks } = this.sessionRepository.get()
    const step = history.findLast(state.album)
    if (isMoving || !step) return
    if (step instanceof CullStep) await this.culler.takeBack(step)
    // Waits for unsaved marks, which reading the album again would lose.
    else if (!hasUnsavedMarks) await this.undoMove(step)
  }

  private async undoMove(move: PhotoMove): Promise<void> {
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
