import type { PageApi } from '../../../page-api'
import type { CullSessionRepository } from '../cull-session-repository'
import type { AlbumReloader } from './album-reloader'
import { MoveReport } from './move-report'

export class SessionUndoer {
  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
    private readonly albumReloader: AlbumReloader,
  ) {}

  /** Waits for unsaved marks, which reading the album again would lose. */
  async undo(): Promise<void> {
    const { trashedIds, isMoving, hasUnsavedMarks } = this.sessionRepository.get()
    if (isMoving || hasUnsavedMarks || trashedIds.length === 0) return
    this.sessionRepository.change({ isMoving: true, message: null })
    try {
      await this.api.restore(trashedIds)
      const message = MoveReport.describeRestore(trashedIds.length)
      this.sessionRepository.change({ trashedIds: [], message })
    } catch (error) {
      const message = `The photos could not all be restored. ${(error as Error).message}`
      this.sessionRepository.change({ message })
    }
    await this.albumReloader.reload()
  }
}
