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
    cullFn: () => void = () => void session.cull(photoIds),
  ): readonly Shortcut[] {
    const { culledIds } = session.state.album
    return [
      new Shortcut(labels.cull, { x: cullFn }),
      new Shortcut(labels.takeOff, {
        u: () =>
          photoIds
            .filter((id) => culledIds.has(id))
            .forEach((id) => void session.toggleMark(id, 'culled')),
      }),
    ]
  }
}
