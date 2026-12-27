import type { CullSession } from '../../session/cull-session'
import { MoveBlocker } from '../../session/moves/move-blocker'
import { MoveButton } from './move-button'

interface ArchiveSelectedButtonProps {
  session: CullSession
  selectedIds: ReadonlySet<string>
}

/** Shown once a photo is selected. Archives the selected whatever their marks. */
export function ArchiveSelectedButton({ session, selectedIds }: ArchiveSelectedButtonProps) {
  const archiveCount = selectedIds.size
  if (archiveCount === 0) return null
  return (
    <MoveButton
      label={`Archive the ${archiveCount} selected`}
      blocker={MoveBlocker.findReason(session, { trashCount: 0, archiveCount, ownReason: null })}
      isDelete={false}
      onMove={() => void session.archivePhotos([...selectedIds])}
    />
  )
}
