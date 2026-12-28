import type { MarkdownLine } from '../../hooks/weekly-picks/picks-markdown'
import { useCopyAndDelete } from '../../hooks/weekly-picks/use-copy-and-delete'
import type { CullSession } from '../../session/cull-session'
import { CommitSection } from '../sections/commit-section'

interface CopyAndDeleteSectionProps {
  session: CullSession
  lines: readonly MarkdownLine[]
  onDeleted: () => void
}

/** The Commit section, and that the copy failed. */
export function CopyAndDeleteSection({ session, lines, onDeleted }: CopyAndDeleteSectionProps) {
  const { action, hasCopyFailed } = useCopyAndDelete(session, lines, onDeleted)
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
