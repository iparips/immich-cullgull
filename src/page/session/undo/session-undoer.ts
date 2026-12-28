import { AlbumRemoval } from '../albums/album-removal'
import type { SessionAlbumRemover } from '../albums/session-album-remover'
import type { CullSessionRepository } from '../cull-session-repository'
import { CullStep } from '../moves/cull-step'
import type { SessionCuller } from '../session-culler'
import type { PhotoMoveUndoer } from './photo-move-undoer'
import { UndoBlocker } from './undo-blocker'

/** One per kind of step. */
export interface StepUndoers {
  culler: SessionCuller
  moveUndoer: PhotoMoveUndoer
  albumRemover: SessionAlbumRemover
}

export class SessionUndoer {
  constructor(
    private readonly sessionRepository: CullSessionRepository,
    private readonly undoers: StepUndoers,
  ) {}

  async undo(): Promise<void> {
    const contents = this.sessionRepository.get()
    const step = contents.history.findLast(contents.state.album)
    if (!step || UndoBlocker.isBlocked(contents, step)) return
    if (step instanceof CullStep) await this.undoers.culler.takeBack(step)
    else if (step instanceof AlbumRemoval) {
      await this.undoers.albumRemover.putBack(step.photoIds, step.album)
    } else await this.undoers.moveUndoer.undo(step)
  }
}
