import type { CullSession } from '../../session/cull-session'
import { MoveBlocker } from '../../session/moves/move-blocker'
import { MoveButton } from './move-button'

/** Shown once a photo is culled. */
export function TrashCulledButton({ session }: { session: CullSession }) {
  const trashCount = session.state.album.culledIds.size
  if (trashCount === 0) return null
  return (
    <MoveButton
      label={`Delete the ${trashCount} culled`}
      blocker={MoveBlocker.findReason(session, { trashCount, archiveCount: 0, ownReason: null })}
      isDelete={true}
      onMove={() => void session.trashCulled()}
    />
  )
}
