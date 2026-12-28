import { PhotoReplacement } from '../../../culling'
import type { PageApi } from '../../../page-api'
import type { CropOutcome, UndoneCrop } from '../../../wire/models/crops/crop-requests'
import type { CropFrameValues } from '../../../wire/models/crops/crop-start'
import type { PhotoMark } from '../../../wire/models/photo-mark'
import type { CullSessionRepository } from '../cull-session-repository'
import type { AlbumReloader } from '../moves/album-reloader'
import { CropBlocker } from './crop-blocker'
import { CropStep } from './crop-step'

/** Saves crops and takes them back, and shows the photo as Immich then has it. */
export class SessionCropper {
  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
    private readonly albumReloader: AlbumReloader,
  ) {}

  /** Does nothing while CropBlocker has a reason. A refusal goes into the session's message. */
  async save(photoId: string, frame: CropFrameValues): Promise<void> {
    const contents = this.sessionRepository.get()
    if (CropBlocker.findReason(contents) !== null) return
    const mark = contents.state.album.getMark(photoId)
    this.sessionRepository.change({ isMoving: true, message: null })
    try {
      this.showSaved(photoId, await this.api.saveCrop(photoId, { frame, mark }), mark)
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
      const isShown = this.showUndone(step, undone)
      this.sessionRepository.addToMessage(undone.failure ?? 'Crop undone.')
      return isShown
    } catch (error) {
      const message = `The crop could not be undone. ${(error as Error).message}`
      this.sessionRepository.addToMessage(message)
      return false
    }
  }

  /** In one change, so that the view is drawn once. */
  private showSaved(photoId: string, outcome: CropOutcome, mark: PhotoMark): void {
    const { state, history } = this.sessionRepository.get()
    this.sessionRepository.change({
      state: new PhotoReplacement(photoId, outcome.photo, mark).applyTo(state),
      history: history.add(new CropStep(outcome.photo.id, outcome.undo)),
      message: outcome.failure,
    })
  }

  /** False when the open album does not hold the photo. */
  private showUndone(step: CropStep, { photo }: UndoneCrop): boolean {
    const { state, history } = this.sessionRepository.get()
    const mark = step.getMarkAfterUndo(state.album)
    this.sessionRepository.change({
      state: new PhotoReplacement(step.photoId, photo, mark).applyTo(state),
      history: history.dropFrom(step),
    })
    return state.album.photos.some(({ id }) => id === step.photoId)
  }
}
