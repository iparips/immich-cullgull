import type { CullSession } from '../session/cull-session'

/** Shown after a delete, until it is undone or another replaces it. */
export function UndoTrashButton({ session }: { session: CullSession }) {
  const { trashedIds, isTrashing, hasUnsavedMarks } = session
  if (trashedIds.length === 0) return null
  return (
    <button onClick={() => void session.undoTrash()} disabled={isTrashing || hasUnsavedMarks}>
      Undo delete ({trashedIds.length})
    </button>
  )
}
