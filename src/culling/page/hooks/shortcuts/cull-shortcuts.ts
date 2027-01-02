import type { CullSession } from '../../session/cull-session'
import { Shortcut } from '../../../../shared/keyboard'

interface CullLabels {
  cull: string
  takeOff: string
}

/**
 * Builds the keys that cull photos and take their marks off.
 *
 * Externals:
 * - Cullgull's server: writes
 * - Browser localStorage: writes
 */
export class CullShortcuts {
  /** X only ever culls, and U only ever takes a mark off, whatever marks the photos have. */
  static build(
    session: CullSession,
    photoIds: readonly string[],
    labels: CullLabels,
    cullFn: () => void = () => void session.cull(photoIds),
  ): readonly Shortcut[] {
    const { album } = session.state
    return [
      new Shortcut(labels.cull, { x: cullFn }),
      new Shortcut(labels.takeOff, {
        u: () =>
          photoIds.forEach((id) => {
            const mark = album.getMark(id)
            if (mark !== 'none') void session.toggleMark(id, mark)
          }),
      }),
    ]
  }
}
