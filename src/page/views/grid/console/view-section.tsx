import type { ReactNode } from 'react'
import type { PhotoOrder } from '../../../../culling'
import type { AlbumGridState } from '../../../hooks/grid/use-album-grid'
import type { GridArrangement } from '../../../hooks/grid/grid-arrangement'
import type { ThumbnailSizeState } from '../../../hooks/grid/thumbnails/use-thumbnail-size'
import type { CullSession } from '../../../session/cull-session'
import { ControlSection } from '../../sections/control-section'
import { ChoiceSelect } from './choice-select'
import { DeleteGroupButton } from './delete-group-button'
import { FilterControls } from './filter-controls'
import { SizeSlider } from './size-slider'

const ORDERS: readonly { value: PhotoOrder; label: string }[] = [
  { value: 'oldest', label: 'Oldest first' },
  { value: 'newest', label: 'Newest first' },
]

interface ViewSectionProps {
  session: CullSession
  arrangement: GridArrangement
  onArrange: (arrangement: GridArrangement) => void
  grid: AlbumGridState
  thumbnails: ThumbnailSizeState
}

/** Filters, sorts, groups and enlarges the photos. It marks and moves none. */
export function ViewSection(props: ViewSectionProps) {
  const { session, arrangement, onArrange, grid, thumbnails } = props
  const { album } = session.state
  return (
    <ControlSection kind="View">
      <ViewBlock label="Filter">
        <FilterControls
          album={album}
          filter={arrangement.filter}
          onFilter={(filter) => onArrange(arrangement.setFilter(filter))}
        />
      </ViewBlock>
      <ViewBlock label="Sort">
        <ChoiceSelect
          label="Sort photos"
          value={album.order}
          choices={ORDERS}
          onChoose={grid.sortPhotos}
        />
      </ViewBlock>
      <ViewBlock label="Group">
        <GroupControls {...{ arrangement, onArrange, grid }} />
      </ViewBlock>
      <ViewBlock label="Size">
        <SizeSlider {...thumbnails} />
      </ViewBlock>
    </ControlSection>
  )
}

function ViewBlock({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="view-block" role="group" aria-label={label}>
      {children}
    </div>
  )
}

type GroupControlsProps = Pick<ViewSectionProps, 'arrangement' | 'onArrange' | 'grid'>

function GroupControls({ arrangement, onArrange, grid }: GroupControlsProps) {
  return (
    <>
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
      <DeleteGroupButton selected={grid.actions.selected} />
    </>
  )
}
