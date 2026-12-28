import type { CullSession } from '../../session/cull-session'
import { CullStep } from '../../session/moves/cull-step'
import { UndoHistory } from '../../session/moves/undo-history'

/** Takes back the culls, deletes and archives one press at a time, the latest first. */
export function UndoButton({ session }: { session: CullSession }) {
  const { history, state, isMoving, hasUnsavedMarks } = session
  const step = history.findLast(state.album)
  if (!step) return <button disabled>Undo (Z)</button>
  const isWaiting = hasUnsavedMarks && !(step instanceof CullStep)
  return (
    <button onClick={() => void session.undo()} disabled={isMoving || isWaiting}>
      Undo {UndoHistory.describe(step)} (Z)
    </button>
  )
}
