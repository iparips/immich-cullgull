import type { CullSession } from '../../session/cull-session'
import { Shortcut } from './shortcut'

export class UndoShortcut {
  static build(session: CullSession): Shortcut {
    return new Shortcut('Undo the last cull, delete, archive or removal', {
      z: () => void session.undo(),
    })
  }
}
