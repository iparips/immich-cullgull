import type { PhotoActions } from '../../hooks/photo/photo-actions'
import type { ShortcutsPaneState } from '../../hooks/shortcuts/use-shortcuts'
import type { CullState } from '../../../culling'
import type { PhotoMark } from '../../../wire/models/photo-mark'
import { GroupColour } from '../group-colour'
import { PhotoPlanSection } from '../sections/photo-plan-section'

interface PhotoToolbarProps {
  state: CullState
  /** Of the photo shown. */
  mark: PhotoMark
  actions: PhotoActions
  pane: ShortcutsPaneState
}

export function PhotoToolbar({ state, mark, actions, pane }: PhotoToolbarProps) {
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
      <button onClick={pane.toggle}>Shortcuts (?)</button>
      <PhotoPlanSection mark={mark} onToggle={(toggled) => actions.toggleMark(toggled)} />
    </div>
  )
}
