import type { CullSession } from '../../session/cull-session'
import { MoveBlocker } from '../../session/moves/move-blocker'

/** Shown once a photo is culled. */
export function TrashCulledButton({ session }: { session: CullSession }) {
  const trashCount = session.state.album.culledIds.size
  if (trashCount === 0) return null
  const blocker = MoveBlocker.findReason(session, { trashCount, archiveCount: 0, ownReason: null })
  return (
    <>
      <button
        className="delete"
        disabled={blocker !== null}
        onClick={() => void session.trashCulled()}
      >
        Delete the {trashCount} culled
      </button>
      {blocker && <span className="blocker">{blocker}</span>}
    </>
  )
}
