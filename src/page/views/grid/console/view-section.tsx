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
  return (
    <ControlSection kind="View">
      <ListControls
        session={session}
        year={arrangement.filter.year}
        onYearChange={(year) => onArrange(arrangement.setFilter(arrangement.filter.setYear(year)))}
        onSort={grid.sortPhotos}
      />
      <MarkFilterButtons
        current={arrangement.filter.mark}
        onChoose={(mark) => onArrange(arrangement.setFilter(arrangement.filter.setMark(mark)))}
      />
      <button
        aria-pressed={arrangement.isByMonth}
        onClick={() => onArrange(arrangement.toggleByMonth())}
      >
        Group by month
      </button>
      <button onClick={() => grid.actions.groupByTime()}>Auto group (A)</button>
      <label className="tolerance" title="The longest pause between one photo and the next">
        Auto group tolerance (sec)
        <input
          type="number"
          min={1}
          value={grid.gapText}
          onChange={({ target }) => grid.setGapText(target.value)}
        />
      </label>
    </ControlSection>
  )
}
