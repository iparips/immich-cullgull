import type { PageApi } from '../../page-api'
import type { CullSession } from './cull-session'
import { CullSessionRepository } from './cull-session-repository'
import { GroupMover } from './group-mover'
import { MarkSaver } from './mark-saver'
import { SessionOpener } from './session-opener'
import { SessionPhotoMover } from './moves/session-photo-mover'

type SessionChanges = Pick<
  CullSession,
  'toggleMark' | 'update' | 'moveOn' | 'finishGroup' | 'trashUnpicked' | 'trashCulled' | 'undo'
>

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
    const photoMover = new SessionPhotoMover(api, albumId, sessionRepository, groupMover)
    return {
      toggleMark: (photoId, mark) => markSaver.toggle(photoId, mark),
      moveOn: () => groupMover.moveOn(),
      finishGroup: () => photoMover.finishGroup(),
      trashUnpicked: (photoIds) => photoMover.trashUnpicked(photoIds),
      trashCulled: () => photoMover.trashCulled(),
      undo: () => photoMover.undo(),
      update: (changeFn) => {
        if (!sessionRepository.get().isMoving) sessionRepository.changeState(changeFn)
      },
    }
  }
}
