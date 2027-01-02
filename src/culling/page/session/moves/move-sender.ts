import type { PageApi } from '../../../page-api'
import type { MoveOutcome } from '../../../wire/models/move-outcome'
import type { MarksRequest } from '../../../wire/models/move-requests'
import type { CullSessionRepository } from '../cull-session-repository'
import type { AlbumReloader } from './album-reloader'

/**
 * Asks the server to trash or archive photos, one request at a time.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 * - Browser localStorage: writes
 */
export class MoveSender {
  constructor(
    private readonly api: PageApi,
    private readonly albumId: string,
    private readonly sessionRepository: CullSessionRepository,
    private readonly albumReloader: AlbumReloader,
  ) {}

  /** Null when there was nothing to send, or the server refused, having said so. */
  async applyMarks(request: MarksRequest): Promise<MoveOutcome | null> {
    if (request.trashIds.length === 0) return null
    return this.send(() => this.api.applyMarks(this.albumId, request))
  }

  /** Null as from applyMarks. */
  async archive(photoIds: readonly string[]): Promise<MoveOutcome | null> {
    if (photoIds.length === 0) return null
    return this.send(() => this.api.archive(this.albumId, photoIds))
  }

  private async send(sendFn: () => Promise<MoveOutcome>): Promise<MoveOutcome | null> {
    if (this.sessionRepository.get().isMoving) return null
    this.sessionRepository.change({ isMoving: true, message: null })
    try {
      return await sendFn()
    } catch (error) {
      this.sessionRepository.addToMessage((error as Error).message)
      await this.albumReloader.reload()
      return null
    } finally {
      this.sessionRepository.change({ isMoving: false })
    }
  }
}
