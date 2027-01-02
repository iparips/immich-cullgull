import type { PageApi } from '../../page-api'
import type { CullSession } from './cull-session'
import { CullSessionRepository } from './cull-session-repository'
import { GroupMover } from './group-mover'
import { GroupRepository } from './group-repository'
import { type MarkChanges, MarkChangesFactory } from './mark-changes-factory'
import { AlbumReloader } from './moves/album-reloader'
import { MoveSender } from './moves/move-sender'
import { SessionAlbumAdder } from './albums/session-album-adder'
import { SessionAlbumRemover } from './albums/session-album-remover'
import { SessionOpener } from './session-opener'
import { SessionPhotoMover } from './moves/session-photo-mover'

type MoveChanges = Pick<
  CullSession,
  'trashGroupUnpicked' | 'trashUnpicked' | 'trashCulled' | 'archivePhotos'
>
type AlbumChanges = Pick<
  CullSession,
  'addToAlbum' | 'addToNewAlbum' | 'removeFromAlbum' | 'putBackInAlbum'
>
type SessionChanges = MoveChanges &
  MarkChanges &
  AlbumChanges &
  Pick<CullSession, 'update' | 'moveOn'>

/**
 * Opens an album, and builds the session the page culls it with.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 * - Browser localStorage: reads, writes
 */
export class CullSessionFactory {
  /**
   * Opens an album, passing on its session once it is read and after every change. Keeps no groups
   * in the browser once the signal is aborted.
   */
  static open(
    api: PageApi,
    albumId: string,
    onChange: (session: CullSession) => void,
    closedSignal: AbortSignal,
  ): Promise<void> {
    const sessionRepository = new CullSessionRepository(
      (contents) => onChange({ ...contents, ...changes }),
      new GroupRepository(albumId, closedSignal),
    )
    const changes = CullSessionFactory.buildChanges(api, albumId, sessionRepository)
    return new SessionOpener(api, sessionRepository).open(albumId)
  }

  private static buildChanges(
    api: PageApi,
    albumId: string,
    sessionRepository: CullSessionRepository,
  ): SessionChanges {
    const groupMover = new GroupMover(api, sessionRepository)
    const reloader = new AlbumReloader(api, albumId, sessionRepository)
    const albumRemover = new SessionAlbumRemover(api, albumId, sessionRepository, reloader)
    return {
      ...MarkChangesFactory.build(api, albumId, sessionRepository, albumRemover),
      moveOn: (groupId) => groupMover.moveOn(groupId),
      ...CullSessionFactory.buildMoveChanges(api, albumId, sessionRepository, groupMover),
      update: (changeFn) => {
        if (!sessionRepository.get().isMoving) sessionRepository.changeState(changeFn)
      },
      ...CullSessionFactory.buildAlbumChanges(api, sessionRepository, albumRemover),
    }
  }

  private static buildAlbumChanges(
    api: PageApi,
    sessionRepository: CullSessionRepository,
    albumRemover: SessionAlbumRemover,
  ): AlbumChanges {
    const albumAdder = new SessionAlbumAdder(api, sessionRepository)
    return {
      addToAlbum: (photoIds, album) => albumAdder.addToAlbum(photoIds, album),
      addToNewAlbum: (photoIds, name) => albumAdder.addToNewAlbum(photoIds, name),
      removeFromAlbum: (photoIds, album) => albumRemover.remove(photoIds, album),
      putBackInAlbum: (photoIds, album) => albumRemover.putBack(photoIds, album),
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
    return {
      trashGroupUnpicked: (groupId) => photoMover.trashGroupUnpicked(groupId),
      trashUnpicked: (photoIds) => photoMover.trashUnpicked(photoIds),
      trashCulled: (photoIds) => photoMover.trashCulled(photoIds),
      archivePhotos: (photoIds) => photoMover.archivePhotos(photoIds),
    }
  }
}
