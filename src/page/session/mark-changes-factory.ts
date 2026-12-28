import type { PageApi } from '../../page-api'
import type { SessionAlbumRemover } from './albums/session-album-remover'
import type { CullSession } from './cull-session'
import type { CullSessionRepository } from './cull-session-repository'
import { MarkSaver } from './mark-saver'
import { AlbumReloader } from './moves/album-reloader'
import { SessionCuller } from './session-culler'
import { PhotoMoveUndoer } from './undo/photo-move-undoer'
import { SessionUndoer } from './undo/session-undoer'

/** Undo is among them, since it can take back a cull. */
export type MarkChanges = Pick<CullSession, 'toggleMark' | 'cull' | 'toggleFavourite' | 'undo'>

export class MarkChangesFactory {
  static build(
    api: PageApi,
    albumId: string,
    sessionRepository: CullSessionRepository,
    albumRemover: SessionAlbumRemover,
  ): MarkChanges {
    const markSaver = new MarkSaver(api, sessionRepository)
    const culler = new SessionCuller(markSaver, sessionRepository)
    const reloader = new AlbumReloader(api, albumId, sessionRepository)
    const moveUndoer = new PhotoMoveUndoer(api, sessionRepository, reloader)
    const undoer = new SessionUndoer(sessionRepository, { culler, moveUndoer, albumRemover })
    return {
      toggleMark: (photoId, mark) => culler.toggle(photoId, mark),
      cull: (photoIds) => culler.cull(photoIds),
      toggleFavourite: (photoId) => markSaver.toggleFavourite(photoId),
      undo: () => undoer.undo(),
    }
  }
}
