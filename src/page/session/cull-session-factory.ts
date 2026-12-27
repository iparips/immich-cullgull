import type { PageApi } from '../../page-api'
import type { CullSession } from './cull-session'
import { CullSessionRepository } from './cull-session-repository'
import { GroupMover } from './group-mover'
import { PickSaver } from './pick-saver'
import { SessionOpener } from './session-opener'
import { SessionTrasher } from './session-trasher'

type SessionChanges = Pick<
  CullSession,
  'setPicked' | 'update' | 'moveOn' | 'trashRestOfGroup' | 'trashSelection'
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
    const pickSaver = new PickSaver(api, sessionRepository)
    const groupMover = new GroupMover(api, sessionRepository)
    const trasher = new SessionTrasher(api, albumId, sessionRepository, groupMover)
    return {
      setPicked: (photoId, isPicked) => pickSaver.setPicked(photoId, isPicked),
      moveOn: () => groupMover.moveOn(),
      trashRestOfGroup: () => trasher.trashRestOfGroup(),
      trashSelection: (photoIds) => trasher.trashSelection(photoIds),
      update: (changeFn) => {
        if (!sessionRepository.get().isTrashing) sessionRepository.changeState(changeFn)
      },
    }
  }
}
