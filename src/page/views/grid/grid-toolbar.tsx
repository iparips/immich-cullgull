import type { CullState } from '../../../culling'
import { MoveActionFactory } from '../../hooks/move-actions/move-action-factory'
import type { GridOpener } from '../../hooks/grid/grid-opener'
import type { MoveAction } from '../../hooks/move-actions/move-action'
import { ActSection } from '../sections/act-section'
import { UndoSection } from '../sections/undo-section'
import { ListControls, type ListControlsProps } from './list-controls'

interface GridToolbarProps extends ListControlsProps {
  canDeleteUnpicked: boolean
  selectedIds: ReadonlySet<string>
  gapText: string
  onGapChange: (gapText: string) => void
  onGroupByTime: () => void
  opener: GridOpener
  isUnpickedOnly: boolean
  onToggleUnpicked: () => void
  onGroupSelected: () => void
  onToggleShortcuts: () => void
}

function describeGroups({ groups, currentIndex }: CullState): string {
  if (groups.length === 0) return 'No groups yet'
  if (currentIndex === null) return groups.length === 1 ? '1 group' : `${groups.length} groups`
  const photoCount = groups[currentIndex].photoIds.length
  return `Group ${currentIndex + 1} of ${groups.length} selected, ${photoCount} photos`
}

function buildMoveActions(props: GridToolbarProps): MoveAction[] {
  const { session, year, selectedIds, canDeleteUnpicked } = props
  const { album } = session.state
  const albumIds = album.photos.map(({ id }) => id)
  const yearIds = album.getPhotosOf(year).map(({ id }) => id)
  const factory = new MoveActionFactory(session)
  const actions = [
    factory.buildTrashCulled(albumIds),
    factory.buildArchiveSelected([...selectedIds]),
    factory.buildArchiveMarked(albumIds),
  ]
  if (!canDeleteUnpicked) return actions
  const labelEnd = year === null ? '' : ` of ${year}`
  const trashFn = () => void session.trashUnpicked(yearIds)
  return [...actions, factory.buildTrashUnpicked(yearIds, trashFn, labelEnd)]
}

export function GridToolbar(props: GridToolbarProps) {
  const { opener } = props
  const selectedCount = props.selectedIds.size
  const { state } = props.session
  const { photos, pickedIds } = state.album
  return (
    <div className="toolbar">
      <span>
        {photos.length} photos, {pickedIds.size} picked
      </span>
      <ListControls
        session={props.session}
        year={props.year}
        onYearChange={props.onYearChange}
        onSort={props.onSort}
      />
      <label>
        Gap in seconds
        <input
          type="number"
          min={1}
          value={props.gapText}
          onChange={(event) => props.onGapChange(event.target.value)}
        />
      </label>
      <button onClick={() => opener.viewPhotos()} disabled={photos.length === 0}>
        {selectedCount > 1 ? `Compare the ${selectedCount} selected` : 'Open'}
        {!opener.isEnterForGroup && ' (Enter)'}
      </button>
      <button onClick={props.onGroupByTime}>Group by time (A)</button>
      <button onClick={props.onGroupSelected} disabled={selectedCount < 2}>
        Group the {selectedCount} selected (G)
      </button>
      <span>{describeGroups(state)}</span>
      <button onClick={() => opener.compareGroup()} disabled={opener.groupIndex === null}>
        Compare group{opener.groupIndex !== null && ` ${opener.groupIndex + 1}`}
        {opener.isEnterForGroup && ' (Enter)'}
      </button>
      <button onClick={props.onToggleUnpicked}>
        {props.isUnpickedOnly ? 'Show all' : 'Show unpicked'} (R)
      </button>
      <button onClick={props.onToggleShortcuts}>Shortcuts (?)</button>
      <ActSection actions={buildMoveActions(props)} />
      <UndoSection session={props.session} />
    </div>
  )
}
