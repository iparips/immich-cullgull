import { AlbumRemoval } from '../albums/album-removal'
import type { SessionAlbumRemover } from '../albums/session-album-remover'
import type { CullSessionRepository } from '../cull-session-repository'
import { CullStep } from '../moves/cull-step'
import type { SessionCuller } from '../session-culler'
import type { PhotoMoveUndoer } from './photo-move-undoer'
import { UndoBlocker } from './undo-blocker'

export class SessionUndoer {
  constructor(
    private readonly sessionRepository: CullSessionRepository,
    private readonly culler: SessionCuller,
    private readonly moveUndoer: PhotoMoveUndoer,
    private readonly albumRemover: SessionAlbumRemover,
  ) {}

  async undo(): Promise<void> {
    const contents = this.sessionRepository.get()
    const step = contents.history.findLast(contents.state.album)
    if (!step || UndoBlocker.isBlocked(contents, step)) return
    if (step instanceof CullStep) await this.culler.takeBack(step)
    else if (step instanceof AlbumRemoval) {
      await this.albumRemover.putBack(step.photoIds, step.album)
    } else await this.moveUndoer.undo(step)
  }
}
