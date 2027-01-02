import type { PageApi } from '../../../page-api'
import type { CropRequest } from '../../../wire/models/crops/crop-requests'
import type { CropFrameValues } from '../../../wire/models/crops/crop-start'
import type { CullSessionRepository } from '../cull-session-repository'
import type { AlbumReloader } from '../moves/album-reloader'
import { CropBlocker } from './crop-blocker'
import type { CropStep } from './crop-step'
import { CropSwapper } from './crop-swapper'
import { EarlierCrop } from './earlier-crop'
import { SessionRecropper } from './session-recropper'

/**
 * Saves crops and takes them back, and shows the photo as Immich then has it.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 * - Browser localStorage: reads, writes
 */
export class SessionCropper {
  private readonly swapper: CropSwapper
  private readonly recropper: SessionRecropper

  constructor(
    private readonly api: PageApi,
    openAlbumId: string,
    private readonly sessionRepository: CullSessionRepository,
    private readonly albumReloader: AlbumReloader,
  ) {
    this.swapper = new CropSwapper(openAlbumId, sessionRepository)
    this.recropper = new SessionRecropper(api, openAlbumId, sessionRepository, this.swapper)
  }

  /** Does nothing while CropBlocker has a reason. A refusal goes into the session's message. */
  async save(photoId: string, frame: CropFrameValues): Promise<void> {
    const contents = this.sessionRepository.get()
    if (CropBlocker.findReason(contents) !== null) return
    const earlier = EarlierCrop.find(contents, photoId)
    if (earlier) return this.finish(await this.recropper.save(earlier, frame))
    await this.saveFirst(photoId, { frame, mark: contents.state.album.getMark(photoId) })
  }

  private async saveFirst(photoId: string, request: CropRequest): Promise<void> {
    this.sessionRepository.change({ isMoving: true, message: null })
    try {
      this.swapper.swapIn(photoId, await this.api.saveCrop(photoId, request), request)
    } catch (error) {
      this.sessionRepository.addToMessage((error as Error).message)
    }
    this.sessionRepository.change({ isMoving: false })
  }

  /** For now. The original may only be out of reach. */
  forget(photoId: string): void {
    const earlierCrops = new Map(this.sessionRepository.get().earlierCrops)
    earlierCrops.delete(photoId)
    this.sessionRepository.change({ earlierCrops })
  }

  /** Only for a step that UndoBlocker lets through. */
  async undo(step: CropStep): Promise<void> {
    this.sessionRepository.change({ isMoving: true, message: null })
    await this.finish(await this.takeBack(step))
  }

  private async finish(isShown: boolean): Promise<void> {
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
