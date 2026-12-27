import type { CullSession } from '../../session/cull-session'
import type { LastMove } from '../../session/moves/last-move'

function describeMove({ trashedIds, archivedIds }: LastMove): string {
  if (archivedIds.length === 0) return 'delete'
  return trashedIds.length === 0 ? 'archive' : 'archive and delete'
}

/** Takes back the last move alone, so it is disabled until photos have moved. */
export function UndoButton({ session }: { session: CullSession }) {
  const { lastMove, isMoving, hasUnsavedMarks } = session
  if (!lastMove) return <button disabled>Undo delete or archive</button>
  const photoCount = lastMove.trashedIds.length + lastMove.archivedIds.length
  return (
    <button onClick={() => void session.undo()} disabled={isMoving || hasUnsavedMarks}>
      Undo {describeMove(lastMove)} ({photoCount})
    </button>
  )
}
