import type { CullSession } from '../../session/cull-session'
import { ControlSection } from './control-section'
import { UndoButton } from './undo-button'

export function UndoSection({ session }: { session: CullSession }) {
  return (
    <ControlSection kind="Undo">
      <UndoButton session={session} />
    </ControlSection>
  )
}
