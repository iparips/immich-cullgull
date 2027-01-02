import type { PageApi } from '../../page-api'
import { TIMELINE_ID } from '../../../shared/wire/models/timeline'
import type { CullSessionRepository } from './cull-session-repository'

/**
 * Reads an album into the session, then the other albums of its photos.
 *
 * Externals:
 * - Cullgull's server: reads
 * - Browser localStorage: reads, writes
 */
export class SessionOpener {
  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
  ) {}

  /** The other albums take longer, so the photos show first. */
  async open(albumId: string): Promise<void> {
    try {
      const order = albumId === TIMELINE_ID ? 'newest' : 'oldest'
      this.sessionRepository.openAlbum(await this.api.readAlbum(albumId), order)
    } catch (error) {
      const message = `The album could not be opened. ${(error as Error).message}`
      return this.sessionRepository.change({ message })
    }
    await this.readOtherAlbums(albumId)
  }

  private async readOtherAlbums(albumId: string): Promise<void> {
    try {
      this.sessionRepository.setOtherAlbums(await this.api.readOtherAlbums(albumId))
    } catch (error) {
      this.sessionRepository.change({ hasOtherAlbumsFailed: true })
      const message = 'Other albums could not be read, so nothing can be deleted. Reload the page.'
      this.sessionRepository.addToMessage(`${message} ${(error as Error).message}`)
    }
  }
}
