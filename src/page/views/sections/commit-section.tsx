import type { ReactNode } from 'react'
import { MoveAction } from '../../hooks/move-actions/move-action'
import { ControlSection } from './control-section'

interface CommitSectionProps {
  actions: readonly MoveAction[]
  /** What comes after the buttons that move photos. */
  children?: ReactNode
}

/** The buttons that take photos out of the album, and why those with photos to move may not. */
export function CommitSection({ actions, children }: CommitSectionProps) {
  const blocker = MoveAction.findBlockerToShow(actions)
  return (
    <ControlSection kind="Commit">
      {actions.map((action, index) => (
        // By place, since a label's count changes while its button may have the focus.
        <button
          key={index}
          className={action.button.isDelete ? 'delete' : undefined}
          title={action.blocker ?? undefined}
          disabled={action.blocker !== null}
          onClick={() => action.run()}
        >
          {action.button.label}
        </button>
      ))}
      {blocker && <span className="blocker">{blocker}</span>}
      {children}
    </ControlSection>
  )
}
