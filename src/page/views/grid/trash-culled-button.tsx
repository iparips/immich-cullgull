import type { CullSession } from '../../session/cull-session'
import { MoveBlocker } from '../../session/moves/move-blocker'

/** Shown once a photo is culled. */
export function TrashCulledButton({ session }: { session: CullSession }) {
  const photoCount = session.state.album.culledIds.size
  if (photoCount === 0) return null
  const blocker = MoveBlocker.findReason(session, { photoCount, keeperCount: null })
  return (
    <>
      <button
        className="delete"
        disabled={blocker !== null}
        onClick={() => void session.trashCulled()}
      >
        Delete the {photoCount} culled
      </button>
      {blocker && <span className="blocker">{blocker}</span>}
    </>
  )
}
