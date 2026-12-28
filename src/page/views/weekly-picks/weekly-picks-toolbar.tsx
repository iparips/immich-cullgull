import type { ReactNode } from 'react'
import type { ShortcutsPaneState } from '../../hooks/shortcuts/use-shortcuts'
import type { CullSession } from '../../session/cull-session'
import { UndoSection } from '../sections/undo-section'

interface WeeklyPicksToolbarProps {
  session: CullSession
  /** Such as "Cancel" or "Back to the grid (Esc)". */
  closeLabel: string
  onClose: () => void
  pane: ShortcutsPaneState
  /** The Commit section, once there is a list. */
  children?: ReactNode
}

export function WeeklyPicksToolbar(props: WeeklyPicksToolbarProps) {
  const { session, closeLabel, onClose, pane, children } = props
  return (
    <div className="toolbar">
      <button onClick={onClose}>{closeLabel}</button>
      <button className="link" onClick={pane.toggle}>
        Shortcuts (?)
      </button>
      {children}
      <UndoSection session={session} />
    </div>
  )
}
