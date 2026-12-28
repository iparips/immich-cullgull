import type { PicksDraft } from '../../hooks/weekly-picks/picks-draft'
import { useCopyAndDelete } from '../../hooks/weekly-picks/use-copy-and-delete'
import type { CullSession } from '../../session/cull-session'
import { CommitSection } from '../sections/commit-section'

interface CopyAndDeleteSectionProps {
  session: CullSession
  draft: PicksDraft
  onDeleted: () => void
}

/** The Commit section, and that the copy failed. */
export function CopyAndDeleteSection({ session, draft, onDeleted }: CopyAndDeleteSectionProps) {
  const { action, hasCopyFailed } = useCopyAndDelete(session, draft, onDeleted)
  return (
    <CommitSection actions={[action]}>
      {hasCopyFailed && (
        <span className="blocker" role="status">
          Could not copy the list, so nothing was deleted.
        </span>
      )}
    </CommitSection>
  )
}
