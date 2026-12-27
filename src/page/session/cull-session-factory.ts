import type { PageApi } from '../../page-api'
import type { CullSession } from './cull-session'
import { CullSessionRepository } from './cull-session-repository'
import { GroupMover } from './group-mover'
import { MarkSaver } from './mark-saver'
import { AlbumReloader } from './moves/album-reloader'
import { MoveSender } from './moves/move-sender'
import { SessionOpener } from './session-opener'
import { SessionPhotoMover } from './moves/session-photo-mover'
import { SessionUndoer } from './moves/session-undoer'

type MoveChanges = Pick<
  CullSession,
  | 'trashGroupUnpicked'
  | 'trashUnpicked'
  | 'trashCulled'
  | 'archiveMarked'
  | 'archivePhotos'
  | 'undo'
>
type SessionChanges = MoveChanges &
  Pick<CullSession, 'toggleMark' | 'toggleFavourite' | 'update' | 'moveOn'>

export class CullSessionFactory {
  /** Opens an album, passing on its session once it is read and after every change. */
  static open(
    api: PageApi,
    albumId: string,
    onChange: (session: CullSession) => void,
  ): Promise<void> {
    const sessionRepository = new CullSessionRepository((contents) =>
      onChange({ ...contents, ...changes }),
    )
    const changes = CullSessionFactory.buildChanges(api, albumId, sessionRepository)
    return new SessionOpener(api, sessionRepository).open(albumId)
  }

  private static buildChanges(
    api: PageApi,
    albumId: string,
    sessionRepository: CullSessionRepository,
  ): SessionChanges {
    const markSaver = new MarkSaver(api, sessionRepository)
    const groupMover = new GroupMover(api, sessionRepository)
    return {
      toggleMark: (photoId, mark) => markSaver.toggle(photoId, mark),
      toggleFavourite: (photoId) => markSaver.toggleFavourite(photoId),
      moveOn: () => groupMover.moveOn(),
      ...CullSessionFactory.buildMoveChanges(api, albumId, sessionRepository, groupMover),
      update: (changeFn) => {
        if (!sessionRepository.get().isMoving) sessionRepository.changeState(changeFn)
      },
    }
  }

  private static buildMoveChanges(
    api: PageApi,
    albumId: string,
    sessionRepository: CullSessionRepository,
    groupMover: GroupMover,
  ): MoveChanges {
    const reloader = new AlbumReloader(api, albumId, sessionRepository)
    const sender = new MoveSender(api, albumId, sessionRepository, reloader)
    const photoMover = new SessionPhotoMover(sender, sessionRepository, groupMover, reloader)
    const undoer = new SessionUndoer(api, sessionRepository, reloader)
    return {
      trashGroupUnpicked: () => photoMover.trashGroupUnpicked(),
      trashUnpicked: (photoIds) => photoMover.trashUnpicked(photoIds),
      trashCulled: (photoIds) => photoMover.trashCulled(photoIds),
      archiveMarked: (photoIds) => photoMover.archiveMarked(photoIds),
      archivePhotos: (photoIds) => photoMover.archivePhotos(photoIds),
      undo: () => undoer.undo(),
    }
  }
}
