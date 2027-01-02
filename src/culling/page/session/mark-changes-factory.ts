import type { PageApi } from '../../page-api'
import type { SessionAlbumRemover } from './albums/session-album-remover'
import { SessionCropper } from './crops/session-cropper'
import type { CullSession } from './cull-session'
import type { CullSessionRepository } from './cull-session-repository'
import { MarkSaver } from './mark-saver'
import { AlbumReloader } from './moves/album-reloader'
import { SessionCuller } from './session-culler'
import { PhotoMoveUndoer } from './undo/photo-move-undoer'
import { SessionUndoer, type StepUndoers } from './undo/session-undoer'

/** Undo is among them, since it can take back a cull, and so are crops, which it takes back too. */
export type MarkChanges = Pick<
  CullSession,
  'toggleMark' | 'cull' | 'toggleFavourite' | 'undo' | 'saveCrop' | 'forgetEarlierCrop'
>

/**
 * Builds the session's changes to marks, favourites and crops, and undo.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 * - Browser localStorage: reads, writes
 */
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
    const cropper = new SessionCropper(api, albumId, sessionRepository, reloader)
    const undoers = { culler, albumRemover, cropper }
    const undoer = MarkChangesFactory.buildUndoer(api, sessionRepository, reloader, undoers)
    return {
      toggleMark: (photoId, mark) => culler.toggle(photoId, mark),
      cull: (photoIds) => culler.cull(photoIds),
      toggleFavourite: (photoId) => markSaver.toggleFavourite(photoId),
      undo: () => undoer.undo(),
      ...MarkChangesFactory.buildCropChanges(cropper),
    }
  }

  private static buildCropChanges(
    cropper: SessionCropper,
  ): Pick<CullSession, 'saveCrop' | 'forgetEarlierCrop'> {
    return {
      saveCrop: (photoId, frame) => cropper.save(photoId, frame),
      forgetEarlierCrop: (photoId) => cropper.forget(photoId),
    }
  }

  private static buildUndoer(
    api: PageApi,
    sessionRepository: CullSessionRepository,
    reloader: AlbumReloader,
    undoers: Omit<StepUndoers, 'moveUndoer'>,
  ): SessionUndoer {
    const moveUndoer = new PhotoMoveUndoer(api, sessionRepository, reloader)
    return new SessionUndoer(sessionRepository, { ...undoers, moveUndoer })
  }
}
