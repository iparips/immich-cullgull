import type { AlbumGridState } from '../../../hooks/grid/use-album-grid'
import type { GridArrangement } from '../../../hooks/grid/grid-arrangement'
import type { CullSession } from '../../../session/cull-session'
import { ControlSection } from '../../sections/control-section'
import { ListControls } from './list-controls'
import { MarkFilterButtons } from './mark-filter-buttons'

interface ViewSectionProps {
  session: CullSession
  arrangement: GridArrangement
  onArrange: (arrangement: GridArrangement) => void
  grid: AlbumGridState
}

/** Filters, sorts and groups the photos. It marks and moves none. */
export function ViewSection({ session, arrangement, onArrange, grid }: ViewSectionProps) {
  const selectedCount = grid.selection.selectedIds.size
  return (
    <ControlSection kind="View">
      <ListControls
        session={session}
        year={arrangement.year}
        onYearChange={(year) => onArrange(arrangement.setYear(year))}
        onSort={grid.sortPhotos}
      />
      <MarkFilterButtons
        current={arrangement.filter}
        onChoose={(filter) => onArrange(arrangement.setFilter(filter))}
      />
      <button
        aria-pressed={arrangement.isByMonth}
        onClick={() => onArrange(arrangement.toggleByMonth())}
      >
        Group by month
      </button>
      <div className="auto-group">
        <button onClick={() => grid.actions.groupByTime()}>Auto group (A)</button>
        <span>photos taken within</span>
        <input
          type="number"
          min={1}
          aria-label="Most seconds between photos of a group"
          value={grid.gapText}
          onChange={({ target }) => grid.setGapText(target.value)}
        />
        <span>seconds of each other</span>
      </div>
      <button onClick={() => grid.actions.selected.group()} disabled={selectedCount < 2}>
        Group the {selectedCount > 0 && `${selectedCount} `}selected (G)
      </button>
    </ControlSection>
  )
}
