import type { PicksDraft } from '../../hooks/weekly-picks/picks-draft'
import { PicksReport } from '../../hooks/weekly-picks/picks-report'
import type { CullSession } from '../../session/cull-session'

interface PicksListProps {
  session: CullSession
  draft: PicksDraft
  onChange: (draft: PicksDraft) => void
  /** Its text is marked. Null when none is large. */
  largeId: string | null
}

/** The list, which the user can edit, and what was left out of it. */
export function PicksList({ session, draft, onChange, largeId }: PicksListProps) {
  const { album } = session.state
  const pickedCount = draft.photoIds.filter((id) => album.pickedIds.has(id)).length
  const counts = {
    pickedCount,
    excludedCount: draft.excludedIds.length,
  }
  return (
    <>
      {draft.entries.length > 0 && (
        <div className="picks-text">
          {draft.entries.map((entry, index) => (
            <textarea
              key={entry.photoIds[0]}
              aria-label={`Text ${index + 1} of ${draft.entries.length}`}
              className={largeId && entry.photoIds.includes(largeId) ? 'marked' : undefined}
              rows={entry.text.split('\n').length}
              value={entry.text}
              onChange={({ target }) => onChange(draft.write(index, target.value))}
            />
          ))}
        </div>
      )}
      {PicksReport.describe(draft.weeklyPicks, counts).map((line) => (
        <p key={line}>{line}</p>
      ))}
    </>
  )
}
