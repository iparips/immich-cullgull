import type { CullSession } from '../../session/cull-session'
import { Shortcut } from './shortcut'

interface CullLabels {
  cull: string
  takeOff: string
}

export class CullShortcuts {
  /** X only ever culls, and U only ever takes the cull off, whatever marks the photos have. */
  static build(
    session: CullSession,
    photoIds: readonly string[],
    labels: CullLabels,
  ): readonly Shortcut[] {
    const { culledIds } = session.state.album
    const toggleCulls = (ids: readonly string[]) =>
      ids.forEach((id) => void session.toggleMark(id, 'culled'))
    return [
      new Shortcut(labels.cull, {
        x: () => toggleCulls(photoIds.filter((id) => !culledIds.has(id))),
      }),
      new Shortcut(labels.takeOff, {
        u: () => toggleCulls(photoIds.filter((id) => culledIds.has(id))),
      }),
    ]
  }
}
