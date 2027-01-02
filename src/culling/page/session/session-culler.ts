import type { ToggledMark } from '../../wire/models/photo-mark'
import type { CullSessionRepository } from './cull-session-repository'
import type { MarkSaver } from './mark-saver'
import { CullStep } from './moves/cull-step'

/**
 * Culls photos so that one undo takes back all that one press culled.
 *
 * Externals:
 * - Cullgull's server: writes
 * - Browser localStorage: writes
 */
export class SessionCuller {
  constructor(
    private readonly markSaver: MarkSaver,
    private readonly sessionRepository: CullSessionRepository,
  ) {}

  toggle(photoId: string, mark: ToggledMark): Promise<void> {
    const { album } = this.sessionRepository.get().state
    const isCull = album.getToggledMark(photoId, mark) === 'culled'
    return isCull ? this.cull([photoId]) : this.markSaver.toggle(photoId, mark)
  }

  /** Leaves alone a photo that is culled already. */
  async cull(photoIds: readonly string[]): Promise<void> {
    const { state, history, isMoving } = this.sessionRepository.get()
    const step = CullStep.build(photoIds, state.album)
    if (isMoving || !step) return
    this.sessionRepository.change({ history: history.add(step) })
    await Promise.all(step.photos.map(({ photoId }) => this.markSaver.setMark(photoId, 'culled')))
  }

  async takeBack({ photos }: CullStep): Promise<void> {
    await Promise.all(
      photos.map(({ photoId, markBefore }) => this.markSaver.setMark(photoId, markBefore)),
    )
  }
}
