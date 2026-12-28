import type { CullSession } from '../../session/cull-session'
import { UndoBlocker } from '../../session/undo/undo-blocker'
import { UndoHistory } from '../../session/undo/undo-history'

/** Takes back the culls, deletes, archives and removals one press at a time, the latest first. */
export function UndoButton({ session }: { session: CullSession }) {
  const step = session.history.findLast(session.state.album)
  if (!step) return <button disabled>Undo (Z)</button>
  return (
    <button onClick={() => void session.undo()} disabled={UndoBlocker.isBlocked(session, step)}>
      Undo {UndoHistory.describe(step)} (Z)
    </button>
  )
}
