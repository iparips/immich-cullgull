import type { UndoneCrop } from '../../wire/models/crops/crop-requests'
import type { Logger } from '../logger'

const CROP_PATH = /^\/api\/crops\/([^/]+)(\/undo)?$/

/** Logs each crop saved or undone. The ID in the path is the photo's before it. */
export class CropLogger {
  constructor(private readonly logger: Logger) {}

  async log({ method, url }: Request, answer: Response): Promise<void> {
    const [, photoId, undo] = CROP_PATH.exec(new URL(url).pathname) ?? []
    if (!photoId || method !== 'POST') return
    const crop = (await answer.clone().json()) as UndoneCrop
    if (undo) this.logUndone(photoId, crop)
    else this.logSaved(photoId, crop)
  }

  private logSaved(photoId: string, { photo, failure }: UndoneCrop): void {
    if (failure === null) this.logger.info(`Cropped: photo ${photoId}, now ${photo.id}`)
    else this.logger.warn(`Crop not redrawn yet: photo ${photoId}`)
  }

  private logUndone(photoId: string, { photo, failure }: UndoneCrop): void {
    const line = `Crop undone: photo ${photoId}, now ${photo.id}`
    if (failure === null) this.logger.info(line)
    else this.logger.warn(`${line}, cause: ${failure}`)
  }
}
