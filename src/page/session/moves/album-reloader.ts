import type { PageApi } from '../../../page-api'
import type { CullSessionRepository } from '../cull-session-repository'

export class AlbumReloader {
  constructor(
    private readonly api: PageApi,
    private readonly albumId: string,
    private readonly sessionRepository: CullSessionRepository,
  ) {}

  /** Drops an ID that no longer exists in Immich, so that deleting again can work. */
  async reload(): Promise<void> {
    // Holds off other changes, since a pick made meanwhile would be lost to the older answer.
    this.sessionRepository.change({ isMoving: true })
    try {
      this.sessionRepository.replaceAlbum(await this.api.readAlbum(this.albumId))
    } catch {
      this.sessionRepository.addToMessage('The album could not be read again. Reload the page.')
    } finally {
      this.sessionRepository.change({ isMoving: false })
    }
  }
}
