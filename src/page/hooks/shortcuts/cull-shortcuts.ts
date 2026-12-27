import type { CullSession } from '../../session/cull-session'
import type { Shortcuts } from './use-shortcuts'

export class CullShortcuts {
  /** X only ever culls, and U only ever takes the cull off, whatever marks the photos have. */
  static build(session: CullSession, photoIds: readonly string[]): Shortcuts {
    const { culledIds } = session.state.album
    const toggleCulls = (ids: readonly string[]) =>
      ids.forEach((id) => void session.toggleMark(id, 'culled'))
    return {
      x: () => toggleCulls(photoIds.filter((id) => !culledIds.has(id))),
      u: () => toggleCulls(photoIds.filter((id) => culledIds.has(id))),
    }
  }
}
