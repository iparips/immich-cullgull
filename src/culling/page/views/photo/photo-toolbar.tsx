import type { PhotoActions } from '../../hooks/photo/photo-actions'
import type { ShortcutsPaneState } from '../../hooks/shortcuts/use-shortcuts'
import type { Photo } from '../../../../shared/wire/models/photo'
import type { CullSession } from '../../session/cull-session'
import { GroupColour } from '../group-colour'
import { CommitSection } from '../sections/commit-section'
import { PhotoPlanSection } from '../sections/photo-plan-section'
import { UndoSection } from '../sections/undo-section'

interface PhotoToolbarProps {
  session: CullSession
  photo: Photo
  actions: PhotoActions
  pane: ShortcutsPaneState
}

export function PhotoToolbar({ session, photo, actions, pane }: PhotoToolbarProps) {
  const { state } = session
  const { previous, next, groupIndex, position } = actions
  return (
    <div className="toolbar">
      <button onClick={() => actions.close()}>Back to the grid (Esc)</button>
      <button onClick={() => actions.show(previous)} disabled={!previous}>
        Previous (←)
      </button>
      <button onClick={() => actions.show(next)} disabled={!next}>
        Next (→)
      </button>
      <span>{position}</span>
      {groupIndex === null ? (
        <span className="blocker">Not in a group</span>
      ) : (
        <button
          className={`group-label ${GroupColour.getClassName(groupIndex)}`}
          onClick={() => actions.viewGroup()}
        >
          Open group {groupIndex + 1}, {state.groups[groupIndex].photoIds.length} photos (Enter)
        </button>
      )}
      <button className="link" onClick={pane.toggle}>
        Shortcuts (?)
      </button>
      <PhotoPlanSection
        mark={state.album.getMark(photo.id)}
        onToggle={(mark) => actions.toggleMark(mark)}
        isFavourite={photo.isFavourite}
        onToggleFavourite={() => actions.toggleFavourite()}
      />
      <CommitSection actions={[actions.archive]}>
        {actions.canCrop && <button onClick={() => actions.crop()}>Crop (R)</button>}
      </CommitSection>
      <UndoSection session={session} />
    </div>
  )
}
