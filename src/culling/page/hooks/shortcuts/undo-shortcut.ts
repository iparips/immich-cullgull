import type { CullSession } from '../../session/cull-session'
import { Shortcut } from '../../../../shared/keyboard'

/**
 * Builds the key that undoes the latest step.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 * - Browser localStorage: reads, writes
 */
export class UndoShortcut {
  static build(session: CullSession): Shortcut {
    return new Shortcut('Undo the last cull, delete, archive, removal or crop', {
      z: () => void session.undo(),
    })
  }
}
