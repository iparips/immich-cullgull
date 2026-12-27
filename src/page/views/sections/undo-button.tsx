import type { CullSession } from '../../session/cull-session'
import type { PhotoMove } from '../../session/moves/photo-move'

function describeMove({ trashedIds, archivedIds }: PhotoMove): string {
  if (archivedIds.length === 0) return 'delete'
  return trashedIds.length === 0 ? 'archive' : 'archive and delete'
}

/** Takes back the moves one press at a time, the latest first. */
export function UndoButton({ session }: { session: CullSession }) {
  const { moves, isMoving, hasUnsavedMarks } = session
  const move = moves.at(-1)
  if (!move) return <button disabled>Undo delete or archive</button>
  const photoCount = move.trashedIds.length + move.archivedIds.length
  return (
    <button onClick={() => void session.undo()} disabled={isMoving || hasUnsavedMarks}>
      Undo {describeMove(move)} ({photoCount})
    </button>
  )
}
