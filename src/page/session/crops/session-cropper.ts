import type { PageApi } from '../../../page-api'
import type { CropFrameValues } from '../../../wire/models/crops/crop-start'
import type { CullSessionRepository } from '../cull-session-repository'
import type { AlbumReloader } from '../moves/album-reloader'
import { CropBlocker } from './crop-blocker'
import type { CropStep } from './crop-step'
import { CropSwapper } from './crop-swapper'

/** Saves crops and takes them back, and shows the photo as Immich then has it. */
export class SessionCropper {
  private readonly swapper: CropSwapper

  constructor(
    private readonly api: PageApi,
    openAlbumId: string,
    private readonly sessionRepository: CullSessionRepository,
    private readonly albumReloader: AlbumReloader,
  ) {
    this.swapper = new CropSwapper(openAlbumId, sessionRepository)
  }

  /** Does nothing while CropBlocker has a reason. A refusal goes into the session's message. */
  async save(photoId: string, frame: CropFrameValues): Promise<void> {
    const contents = this.sessionRepository.get()
    if (CropBlocker.findReason(contents) !== null) return
    const mark = contents.state.album.getMark(photoId)
    this.sessionRepository.change({ isMoving: true, message: null })
    try {
      this.swapper.swapIn(photoId, await this.api.saveCrop(photoId, { frame, mark }), mark)
    } catch (error) {
      this.sessionRepository.addToMessage((error as Error).message)
    }
    this.sessionRepository.change({ isMoving: false })
  }

  /** Only for a step that UndoBlocker lets through. */
  async undo(step: CropStep): Promise<void> {
    this.sessionRepository.change({ isMoving: true, message: null })
    const isShown = await this.takeBack(step)
    if (isShown) this.sessionRepository.change({ isMoving: false })
    else await this.albumReloader.reload()
  }

  /** False when the open album has to be read again. */
  private async takeBack(step: CropStep): Promise<boolean> {
    try {
      const undone = await this.api.undoCrop(step.photoId, step.request)
      const isShown = this.swapper.swapBack(step, undone)
      this.sessionRepository.addToMessage(undone.failure ?? 'Crop undone.')
      return isShown
    } catch (error) {
      const message = `The crop could not be undone. ${(error as Error).message}`
      this.sessionRepository.addToMessage(message)
      return false
    }
  }
}
