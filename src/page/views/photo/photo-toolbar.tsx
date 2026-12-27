import type { PhotoActions } from '../../hooks/photo/photo-actions'
import type { CullState } from '../../../culling'
import type { Photo } from '../../../wire/models/photo'
import { GroupColour } from '../group-colour'

interface PhotoToolbarProps {
  state: CullState
  photo: Photo
  actions: PhotoActions
}

export function PhotoToolbar({ state, photo, actions }: PhotoToolbarProps) {
  const { photos } = state.album
  const { previous, next, groupIndex } = actions
  return (
    <div className="toolbar">
      <button onClick={() => actions.close()}>Back to the grid (Esc)</button>
      <button onClick={() => actions.show(previous)} disabled={!previous}>
        Previous (←)
      </button>
      <button onClick={() => actions.show(next)} disabled={!next}>
        Next (→)
      </button>
      <span>
        {photos.indexOf(photo) + 1} of {photos.length}
      </span>
      {groupIndex === null ? (
        <span className="blocker">Not in a group</span>
      ) : (
        <button
          className={`group-label ${GroupColour.getClassName(groupIndex)}`}
          onClick={() => actions.viewGroup()}
        >
          View group {groupIndex + 1}, {state.groups[groupIndex].photoIds.length} photos (Enter)
        </button>
      )}
    </div>
  )
}
