import type { PhotoActions } from '../../hooks/photo/photo-actions'
import type { ShortcutsPaneState } from '../../hooks/shortcuts/use-shortcuts'
import type { CullState } from '../../../culling'
import { GroupColour } from '../group-colour'

interface PhotoToolbarProps {
  state: CullState
  actions: PhotoActions
  pane: ShortcutsPaneState
}

export function PhotoToolbar({ state, actions, pane }: PhotoToolbarProps) {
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
          View group {groupIndex + 1}, {state.groups[groupIndex].photoIds.length} photos (Enter)
        </button>
      )}
      <button onClick={pane.toggle}>Shortcuts (?)</button>
    </div>
  )
}
