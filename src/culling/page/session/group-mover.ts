import type { PageApi } from '../../page-api'
import type { CullSessionRepository } from './cull-session-repository'

/**
 * Moves on from a group, and saves its photos as looked at.
 *
 * Externals:
 * - Cullgull's server: writes
 * - Browser localStorage: writes
 */
export class GroupMover {
  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
  ) {}

  /** Marks the group looked at and drops it, saved or not. Shows the message given. */
  async moveOn(groupId: string, message: string | null = null): Promise<void> {
    const { state, isMoving } = this.sessionRepository.get()
    const group = state.findGroup(groupId)
    if (isMoving || !group) return
    this.sessionRepository.change({ state: state.moveOn(groupId), message })
    try {
      await this.api.markLookedAt(group.photoIds)
    } catch (error) {
      const failureText = 'That group will be offered again, since it was not saved as looked at.'
      this.sessionRepository.addToMessage(`${failureText} ${(error as Error).message}`)
    }
  }
}
