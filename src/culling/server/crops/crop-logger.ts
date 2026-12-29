import type { CropOutcome, UndoneCrop } from '../../wire/models/crops/crop-requests'
import type { Logger } from '../../../shared/server'

const CROP_PATH = /^\/api\/crops\/([^/]+)(\/undo)?$/

/** Logs each crop saved or undone. The ID in the path is the photo's before it. */
export class CropLogger {
  constructor(private readonly logger: Logger) {}

  async log({ method, url }: Request, answer: Response): Promise<void> {
    const [, photoId, undo] = CROP_PATH.exec(new URL(url).pathname) ?? []
    if (!photoId || method !== 'POST') return
    const crop: unknown = await answer.clone().json()
    if (undo) this.logUndone(photoId, crop as UndoneCrop)
    else this.logSaved(photoId, crop as CropOutcome)
  }

  private logSaved(photoId: string, { photo, failure, undo }: CropOutcome): void {
    const ids = `photo ${photoId}, now ${photo.id}`
    if (failure === null) this.logger.info(`Cropped: ${ids}`)
    else if (undo.kind === 'replacement') {
      this.logger.error(`Crop half saved: ${ids}, cause: ${failure}`)
    } else this.logger.warn(`Crop not redrawn yet: photo ${photoId}`)
  }

  private logUndone(photoId: string, { photo, failure }: UndoneCrop): void {
    const line = `Crop undone: photo ${photoId}, now ${photo.id}`
    if (failure === null) this.logger.info(line)
    else this.logger.warn(`${line}, cause: ${failure}`)
  }
}
