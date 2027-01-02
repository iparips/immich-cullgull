import { AlbumRemoval } from '../albums/album-removal'
import type { SessionAlbumRemover } from '../albums/session-album-remover'
import { CropStep } from '../crops/crop-step'
import type { SessionCropper } from '../crops/session-cropper'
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
  cropper: SessionCropper
}

/**
 * Undoes the latest step of the open album, whatever its kind.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 * - Browser localStorage: reads, writes
 */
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
    } else if (step instanceof CropStep) await this.undoers.cropper.undo(step)
    else await this.undoers.moveUndoer.undo(step)
  }
}
