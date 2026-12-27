import type { PageApi } from '../../page-api'
import { TIMELINE_ID } from '../../wire/models/timeline'
import type { CullSessionRepository } from './cull-session-repository'

export class SessionOpener {
  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
  ) {}

  /** The names of other albums take longer, so the photos show first. */
  async open(albumId: string): Promise<void> {
    try {
      const order = albumId === TIMELINE_ID ? 'newest' : 'oldest'
      this.sessionRepository.replaceAlbum(await this.api.readAlbum(albumId), order)
    } catch (error) {
      const message = `The album could not be opened. ${(error as Error).message}`
      return this.sessionRepository.change({ message })
    }
    await this.readOtherAlbumNames(albumId)
  }

  private async readOtherAlbumNames(albumId: string): Promise<void> {
    try {
      const otherAlbumNames = await this.api.readOtherAlbumNames(albumId)
      this.sessionRepository.change({ otherAlbumNames })
    } catch (error) {
      const message = 'Other albums could not be read, so nothing can be deleted. Reload the page.'
      this.sessionRepository.addToMessage(`${message} ${(error as Error).message}`)
    }
  }
}
