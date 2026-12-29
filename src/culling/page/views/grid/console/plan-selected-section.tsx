import type { SelectionActions } from '../../../hooks/grid/selection-actions'
import type { AlbumGridState } from '../../../hooks/grid/use-album-grid'
import { ControlSection } from '../../sections/control-section'
import { OpenButtons } from './open-buttons'

interface PlanSelectedSectionProps {
  grid: AlbumGridState
  selected: SelectionActions
}

/** Compares photos, then marks the selected ones. */
export function PlanSelectedSection({ grid, selected }: PlanSelectedSectionProps) {
  const selectedCount = grid.selection.selectedIds.size
  const noun = selectedCount > 0 ? `the ${selectedCount} selected` : 'the selected'
  return (
    <ControlSection kind="Plan">
      <OpenButtons grid={grid} />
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
