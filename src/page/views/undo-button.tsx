import type { CullSession } from '../session/cull-session'

/** Shown after a delete, until it is undone or another replaces it. */
export function UndoButton({ session }: { session: CullSession }) {
  const { trashedIds, isMoving, hasUnsavedMarks } = session
  if (trashedIds.length === 0) return null
  return (
    <button onClick={() => void session.undo()} disabled={isMoving || hasUnsavedMarks}>
      Undo delete ({trashedIds.length})
    </button>
  )
}
