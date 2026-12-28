import type { SessionContents } from '../cull-session'
import { CullStep } from '../moves/cull-step'
import type { UndoStep } from './undo-history'

export class UndoBlocker {
  /** A move waits for unsaved marks, which reading the album again would lose. */
  static isBlocked({ isMoving, hasUnsavedMarks }: SessionContents, step: UndoStep): boolean {
    return isMoving || (hasUnsavedMarks && !(step instanceof CullStep))
  }
}
