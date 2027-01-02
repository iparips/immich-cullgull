import type { PageApi } from '../../../page-api'
import type { AlbumChangeOutcome } from '../../../wire/models/album-adds/album-change-outcome'
import type { NamedAlbum } from '../../../../shared/wire/models/album-summary'
import type { CullSessionRepository } from '../cull-session-repository'
import type { AlbumReloader } from '../moves/album-reloader'
import { AlbumChange } from './album-change'
import { AlbumChangeBlocker } from './album-change-blocker'
import { AlbumRemoval } from './album-removal'
import { AlbumRemovalReport } from './album-removal-report'

/**
 * Takes photos out of an album, and puts them back.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 * - Browser localStorage: writes
 */
export class SessionAlbumRemover {
  constructor(
    private readonly api: PageApi,
    private readonly openAlbumId: string,
    private readonly sessionRepository: CullSessionRepository,
    private readonly albumReloader: AlbumReloader,
  ) {}

  /** Returns the photos that came out. None when it is blocked, refused or not answered. */
  async remove(photoIds: readonly string[], album: NamedAlbum): Promise<readonly string[]> {
    if (photoIds.length === 0 || this.isBlocked(album)) return []
    this.start(album, 'removing')
    const failureText = `The photos could not be taken out of "${album.name}".`
    const outcome = await this.send(failureText, () => this.api.removeFromAlbum(album.id, photoIds))
    if (outcome) {
      this.dropPhotos(album, outcome)
      this.rememberRemoval(album, outcome.changedIds)
      const report = AlbumRemovalReport.describeRemoval(album.name, outcome, photoIds.length)
      this.sessionRepository.addToMessage(report)
    }
    this.finish(album)
    return outcome?.changedIds ?? []
  }

  async putBack(photoIds: readonly string[], album: NamedAlbum): Promise<void> {
    if (photoIds.length === 0 || this.isBlocked(album)) return
    this.start(album, 'adding')
    const failureText = `The photos could not be put back in "${album.name}".`
    const outcome = await this.send(failureText, () => this.api.putBackInAlbum(album.id, photoIds))
    if (outcome) {
      this.nameOnCards(album, outcome)
      this.forgetRemoval(album, photoIds)
      const report = AlbumRemovalReport.describePutBack(album.name, outcome, photoIds.length)
      this.sessionRepository.addToMessage(report)
    }
    // Even without an answer, since Immich may have put them back.
    if (this.isOpen(album)) await this.albumReloader.reload()
    this.finish(album)
  }

  private isBlocked(album: NamedAlbum): boolean {
    const contents = this.sessionRepository.get()
    return AlbumChangeBlocker.isBlocked(contents, album.id, this.isOpen(album))
  }

  /** Changing the open album moves its photos, which holds off marks and other moves. */
  private start(album: NamedAlbum, kind: 'adding' | 'removing'): void {
    this.sessionRepository.startAlbum(album.id, kind)
    if (this.isOpen(album)) this.sessionRepository.change({ isMoving: true })
  }

  private finish(album: NamedAlbum): void {
    this.sessionRepository.finishAlbum(album.id)
    if (this.isOpen(album)) this.sessionRepository.change({ isMoving: false })
  }

  /** Null when there was no answer, having said so. */
  private async send(
    failureText: string,
    sendFn: () => Promise<AlbumChangeOutcome>,
  ): Promise<AlbumChangeOutcome | null> {
    try {
      return await sendFn()
    } catch (error) {
      this.sessionRepository.addToMessage(`${failureText} ${(error as Error).message}`)
      return null
    }
  }

  private dropPhotos(album: NamedAlbum, { changedIds, unchangedIds }: AlbumChangeOutcome): void {
    const goneIds = [...changedIds, ...unchangedIds]
    if (this.isOpen(album)) {
      this.sessionRepository.changeState((state) => state.replaceAlbum(state.album.remove(goneIds)))
    } else {
      this.sessionRepository.applyAlbumChange(new AlbumChange(album, goneIds, false))
    }
  }

  /** The cards leave out the open album, which holds every photo in the grid. */
  private nameOnCards(album: NamedAlbum, { changedIds, unchangedIds }: AlbumChangeOutcome): void {
    if (this.isOpen(album)) return
    const change = new AlbumChange(album, [...changedIds, ...unchangedIds], true)
    this.sessionRepository.applyAlbumChange(change)
  }

  private rememberRemoval(album: NamedAlbum, photoIds: readonly string[]): void {
    if (photoIds.length === 0) return
    const { history } = this.sessionRepository.get()
    const removal = new AlbumRemoval(album, photoIds, this.isOpen(album))
    this.sessionRepository.change({ history: history.add(removal) })
  }

  /** Those refused too, so that the steps before it can still be undone. */
  private forgetRemoval({ id }: NamedAlbum, photoIds: readonly string[]): void {
    const { history } = this.sessionRepository.get()
    this.sessionRepository.change({ history: history.dropRemoved(id, photoIds) })
  }

  private isOpen({ id }: NamedAlbum): boolean {
    return id === this.openAlbumId
  }
}
