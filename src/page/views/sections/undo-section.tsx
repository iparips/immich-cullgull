import type { ReactNode } from 'react'
import type { CullSession } from '../../session/cull-session'
import { ControlSection } from './control-section'
import { UndoButton } from './undo-button'

interface UndoSectionProps {
  session: CullSession
  /** Shown before the undo button. */
  children?: ReactNode
}

export function UndoSection({ session, children }: UndoSectionProps) {
  return (
    <ControlSection kind="Undo">
      {children}
      <UndoButton session={session} />
    </ControlSection>
  )
}
