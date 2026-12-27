import type { SelectionActions } from '../../../hooks/grid/selection-actions'
import { ControlSection } from '../../sections/control-section'

interface PlanSelectedSectionProps {
  selected: SelectionActions
  selectedCount: number
}

export function PlanSelectedSection({ selected, selectedCount }: PlanSelectedSectionProps) {
  const noun = selectedCount > 0 ? `the ${selectedCount} selected` : 'the selected'
  return (
    <ControlSection kind="Plan">
      <button onClick={() => selected.pick()} disabled={!selected.hasUnpicked()}>
        Pick {noun}
      </button>
      <button onClick={() => selected.cull()} disabled={!selected.hasUnculled()}>
        {/* With one selected, X culls the photo with the focus instead. */}
        Cull {noun}
        {selectedCount > 1 && ' (X)'}
      </button>
      <button onClick={() => selected.unpick()} disabled={!selected.hasPicked()}>
        Unpick {noun}
      </button>
    </ControlSection>
  )
}
