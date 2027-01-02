import type { PageApi } from '../../../page-api'
import type { AlbumAddOutcome } from '../../../wire/models/album-adds/album-add-outcome'
import type { NamedAlbum } from '../../../../shared/wire/models/album-summary'
import { AlbumAddReport } from './album-add-report'
import { AlbumChange } from './album-change'
import { AlbumChangeBlocker } from './album-change-blocker'
import type { CullSessionRepository } from '../cull-session-repository'

/**
 * Adds photos to an album for the open session, and reports what came of it. Adds while photos
 * move too, since the two change nothing of each other's.
 *
 * Externals:
 * - Cullgull's server: writes
 * - Browser localStorage: writes
 */
export class SessionAlbumAdder {
  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
  ) {}

  async addToAlbum(photoIds: readonly string[], { id, name }: NamedAlbum): Promise<void> {
    // The open album is never offered to add to.
    if (AlbumChangeBlocker.isBlocked(this.sessionRepository.get(), id, false)) return
    this.sessionRepository.startAlbum(id, 'adding')
    const failureText = `The photos were not added to "${name}".`
    await this.send(name, failureText, () => this.api.addToAlbum(id, photoIds))
    this.sessionRepository.finishAlbum(id)
  }

  async addToNewAlbum(photoIds: readonly string[], name: string): Promise<void> {
    const failureText = `The album "${name}" was not made.`
    await this.send(name, failureText, () => this.api.addToNewAlbum(name, photoIds))
  }

  private async send(
    albumName: string,
    failureText: string,
    sendFn: () => Promise<AlbumAddOutcome>,
  ): Promise<void> {
    this.sessionRepository.change({ message: null })
    try {
      const outcome = await sendFn()
      const album = { id: outcome.albumId, name: albumName }
      this.sessionRepository.applyAlbumChange(new AlbumChange(album, outcome.inAlbumIds, true))
      // A removal from it that they were in has nothing left to put back.
      const { history } = this.sessionRepository.get()
      this.sessionRepository.change({ history: history.dropRemoved(album.id, outcome.inAlbumIds) })
      this.sessionRepository.addToMessage(AlbumAddReport.describe(albumName, outcome))
    } catch (error) {
      this.sessionRepository.addToMessage(`${failureText} ${(error as Error).message}`)
    }
  }
}
