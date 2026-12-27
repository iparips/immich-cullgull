import type { CullState } from '../../../culling'
import type { CullSession } from '../../session/cull-session'
import { TrashCulledButton } from './trash-culled-button'
import { TrashUnpickedButton } from './trash-unpicked-button'

interface GridToolbarProps {
  session: CullSession
  selectedCount: number
  gapText: string
  onGapChange: (gapText: string) => void
  onGroupByTime: () => void
  onCompareGroup: () => void
  onView: () => void
  isUnpickedOnly: boolean
  onToggleUnpicked: () => void
  onGroupSelected: () => void
}

function describeGroups({ groups, currentIndex }: CullState): string {
  if (groups.length === 0) return 'No groups yet'
  if (currentIndex === null) return groups.length === 1 ? '1 group' : `${groups.length} groups`
  const photoCount = groups[currentIndex].photoIds.length
  return `Group ${currentIndex + 1} of ${groups.length} selected, ${photoCount} photos`
}

export function GridToolbar(props: GridToolbarProps) {
  const { selectedCount } = props
  const { state } = props.session
  const { photos, pickedIds } = state.album
  return (
    <div className="toolbar">
      <span>
        {photos.length} photos, {pickedIds.size} picked
      </span>
      <label>
        Gap in seconds
        <input
          type="number"
          min={1}
          value={props.gapText}
          onChange={(event) => props.onGapChange(event.target.value)}
        />
      </label>
      <button onClick={props.onView} disabled={photos.length === 0}>
        {selectedCount > 1 ? `Compare the ${selectedCount} selected (F)` : 'View (F)'}
      </button>
      <button onClick={props.onGroupByTime}>Group by time (A)</button>
      <button onClick={props.onGroupSelected} disabled={selectedCount < 2}>
        Group the {selectedCount} selected (G)
      </button>
      <span>{describeGroups(state)}</span>
      {state.groups.length > 0 && (
        <button onClick={props.onCompareGroup}>
          Compare group {(state.currentIndex ?? 0) + 1}
          {selectedCount === 0 && ' (Enter)'}
        </button>
      )}
      <button onClick={props.onToggleUnpicked}>
        {props.isUnpickedOnly ? 'Show all' : 'Show unpicked'} (R)
      </button>
      <TrashUnpickedButton session={props.session} />
      <TrashCulledButton session={props.session} />
      {pickedIds.size === 0 && <span className="blocker">Pick a photo to keep first</span>}
    </div>
  )
}
