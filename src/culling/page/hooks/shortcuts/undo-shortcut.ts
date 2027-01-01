import type { CullSession } from '../../session/cull-session'
import { Shortcut } from '../../../../shared/keyboard'

export class UndoShortcut {
  static build(session: CullSession): Shortcut {
    return new Shortcut('Undo the last cull, delete, archive, removal or crop', {
      z: () => void session.undo(),
    })
  }
}
