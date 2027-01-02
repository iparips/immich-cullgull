import type { PageApi } from '../../../page-api'
import type { UndoneCrop } from '../../../wire/models/crops/crop-requests'
import type { CropFrameValues } from '../../../wire/models/crops/crop-start'
import type { CullSessionRepository } from '../cull-session-repository'
import type { CropSwapper } from './crop-swapper'
import type { CropStep } from './crop-step'
import type { EarlierCrop } from './earlier-crop'

const BACK_TO_ORIGINAL = 'The earlier crop was undone first, so this is the original.'

/**
 * Crops an original again, in place of the photo that an earlier crop made of it.
 *
 * Externals:
 * - Cullgull's server: writes
 * - Browser localStorage: reads, writes
 */
export class SessionRecropper {
  constructor(
    private readonly api: PageApi,
    private readonly openAlbumId: string,
    private readonly sessionRepository: CullSessionRepository,
    private readonly swapper: CropSwapper,
  ) {}

  /** False when the earlier crop could not be undone, so that the album has to be read again. */
  async save(earlier: EarlierCrop, frame: CropFrameValues): Promise<boolean> {
    const contents = this.sessionRepository.get()
    const step = earlier.renewStep(contents, this.openAlbumId)
    const history = contents.history.renew(earlier.step, step)
    this.sessionRepository.change({ isMoving: true, message: null, history })
    try {
      const undone = await this.api.undoCrop(step.photoId, step.request)
      await this.replace(step, undone, frame)
      return true
    } catch (error) {
      const { message } = error as Error
      this.sessionRepository.addToMessage(`The earlier crop could not be replaced. ${message}`)
      return false
    }
  }

  private async replace(step: CropStep, undone: UndoneCrop, frame: CropFrameValues): Promise<void> {
    const showSavedFn = await this.saveOriginal(step, undone.photo.id, frame)
    // Only now, so that the original does not show while the new crop is being saved.
    this.swapper.swapBack(step, undone)
    showSavedFn()
    if (undone.failure) this.sessionRepository.addToMessage(undone.failure)
  }

  /** Returns what shows the outcome. */
  private async saveOriginal(
    step: CropStep,
    originalId: string,
    frame: CropFrameValues,
  ): Promise<() => void> {
    const request = { frame, mark: step.getMarkAfterUndo(this.sessionRepository.get().state.album) }
    try {
      const outcome = await this.api.saveCrop(originalId, request)
      return () => this.swapper.swapIn(originalId, outcome, request)
    } catch (error) {
      const text = `${(error as Error).message} ${BACK_TO_ORIGINAL}`
      return () => this.sessionRepository.addToMessage(text)
    }
  }
}
