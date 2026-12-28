import type { PageApi } from '../../../page-api'
import type { AlbumChangeOutcome } from '../../../wire/models/album-adds/album-change-outcome'
import type { NamedAlbum } from '../../../wire/models/album-summary'
import type { CullSessionRepository } from '../cull-session-repository'
import { AlbumChange } from './album-change'
import { AlbumChangeBlocker } from './album-change-blocker'
import { AlbumRemovalReport } from './album-removal-report'

export class SessionAlbumRemover {
  constructor(
    private readonly api: PageApi,
    private readonly openAlbumId: string,
    private readonly sessionRepository: CullSessionRepository,
  ) {}

  /** Returns the photos that came out. None when it is blocked, refused or not answered. */
  async remove(photoIds: readonly string[], album: NamedAlbum): Promise<readonly string[]> {
    if (photoIds.length === 0 || this.isBlocked(album)) return []
    this.start(album, 'removing')
    try {
      const outcome = await this.api.removeFromAlbum(album.id, photoIds)
      this.dropPhotos(album, outcome)
      const report = AlbumRemovalReport.describeRemoval(album.name, outcome, photoIds.length)
      this.sessionRepository.addToMessage(report)
      return outcome.changedIds
    } catch (error) {
      const message = `The photos could not be taken out of "${album.name}".`
      this.sessionRepository.addToMessage(`${message} ${(error as Error).message}`)
      return []
    } finally {
      this.finish(album)
    }
  }

  private isBlocked({ id }: NamedAlbum): boolean {
    return AlbumChangeBlocker.isBlocked(this.sessionRepository.get(), id, this.isOpen(id))
  }

  /** Changing the open album moves its photos, which holds off marks and other moves. */
  private start({ id }: NamedAlbum, kind: 'adding' | 'removing'): void {
    this.sessionRepository.startAlbum(id, kind)
    if (this.isOpen(id)) this.sessionRepository.change({ isMoving: true })
  }

  private finish({ id }: NamedAlbum): void {
    this.sessionRepository.finishAlbum(id)
    if (this.isOpen(id)) this.sessionRepository.change({ isMoving: false })
  }

  private dropPhotos(album: NamedAlbum, { changedIds, unchangedIds }: AlbumChangeOutcome): void {
    const goneIds = [...changedIds, ...unchangedIds]
    if (this.isOpen(album.id)) {
      this.sessionRepository.changeState((state) => state.replaceAlbum(state.album.remove(goneIds)))
    } else {
      this.sessionRepository.applyAlbumChange(new AlbumChange(album, goneIds, false))
    }
  }

  private isOpen(albumId: string): boolean {
    return albumId === this.openAlbumId
  }
}
