import type { PageApi } from '../../page-api'
import type { CullSessionRepository } from './cull-session-repository'

export class GroupMover {
  constructor(
    private readonly api: PageApi,
    private readonly sessionRepository: CullSessionRepository,
  ) {}

  /** Marks the current group looked at and selects the next, saved or not. */
  async moveOn(): Promise<void> {
    const { state, isTrashing } = this.sessionRepository.get()
    const group = state.getCurrentGroup()
    if (isTrashing || !group) return
    this.sessionRepository.change({ state: state.moveOn(), message: null })
    try {
      await this.api.markLookedAt(group.photoIds)
    } catch (error) {
      const message = 'That group will be offered again, since it was not saved as looked at.'
      this.sessionRepository.change({ message: `${message} ${(error as Error).message}` })
    }
  }
}
