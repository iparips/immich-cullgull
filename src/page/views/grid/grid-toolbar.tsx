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
  onCompare: () => void
  onReview: () => void
  onGroupSelected: () => void
}

function describeGroups({ groups, currentIndex }: CullState): string {
  if (groups.length === 0) return 'No groups yet'
  if (currentIndex === null) return groups.length === 1 ? '1 group' : `${groups.length} groups`
  const photoCount = groups[currentIndex].photoIds.length
  return `Group ${currentIndex + 1} of ${groups.length} selected, ${photoCount} photos`
}

export function GridToolbar(props: GridToolbarProps) {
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
      <button onClick={props.onGroupByTime}>Group by time (A)</button>
      <button onClick={props.onGroupSelected} disabled={props.selectedCount < 2}>
        Group the {props.selectedCount} selected (G)
      </button>
      <span>{describeGroups(state)}</span>
      <button onClick={props.onCompare} disabled={state.groups.length === 0}>
        Compare (Enter)
      </button>
      <button onClick={props.onReview} disabled={pickedIds.size === 0}>
        Review the unpicked (R)
      </button>
      <TrashUnpickedButton session={props.session} />
      <TrashCulledButton session={props.session} />
      {pickedIds.size === 0 && <span className="blocker">Pick a photo to keep first</span>}
    </div>
  )
}
