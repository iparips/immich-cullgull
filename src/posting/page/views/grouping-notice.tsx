import type { ReactNode } from 'react'
import type { Grouping } from '../hooks/grouping/use-grouping'

/** What the latest change of a group did, at the foot of the window, over every page. */
export function GroupingNotice({ grouping }: { grouping: Grouping }): ReactNode {
  const { report, undoFn, closeNotice } = grouping
  if (report === null) return null
  const { text, problem } = report
  return (
    <div className="grouping-notice" data-warns={problem !== null}>
      <div>
        {text !== null && <p role="status">{text}</p>}
        {problem !== null && <p role="alert">{problem}</p>}
      </div>
      {undoFn && (
        <button onClick={undoFn}>
          Undo <kbd>Z</kbd>
        </button>
      )}
      <button onClick={closeNotice}>Close</button>
    </div>
  )
}
