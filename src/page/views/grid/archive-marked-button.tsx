import type { CullSession } from '../../session/cull-session'
import { MoveBlocker } from '../../session/moves/move-blocker'
import { MoveButton } from './move-button'

/** Shown once a photo is marked to archive. */
export function ArchiveMarkedButton({ session }: { session: CullSession }) {
  const archiveCount = session.state.album.toArchiveIds.size
  if (archiveCount === 0) return null
  return (
    <MoveButton
      label={`Archive the ${archiveCount} marked`}
      blocker={MoveBlocker.findReason(session, { trashCount: 0, archiveCount, ownReason: null })}
      isDelete={false}
      onMove={() => void session.archiveMarked()}
    />
  )
}
