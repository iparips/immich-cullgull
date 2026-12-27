import type { PhotoGroup } from '../../../culling'
import type { CompareActions } from '../../hooks/side-by-side/compare-actions'

interface CompareToolbarProps {
  group: PhotoGroup
  focusedId: string | null
  actions: CompareActions
}

export function CompareToolbar({ group, focusedId, actions }: CompareToolbarProps) {
  const { photoIds, hiddenCount } = actions.rest
  const blocker = actions.findDeleteBlocker()
  const hidden = hiddenCount > 0 ? `, ${hiddenCount} hidden` : ''
  const onFocused = (actFn: (photoId: string) => void) => () => focusedId && actFn(focusedId)
  return (
    <div className="toolbar">
      <button onClick={() => actions.close()}>Back to the grid (Esc)</button>
      <span>
        {group.photoIds.length} photos, {group.hiddenIds.size} hidden
      </span>
      <button onClick={onFocused((id) => actions.hide(id))}>Hide (H)</button>
      <button onClick={() => actions.showAll()} disabled={group.hiddenIds.size === 0}>
        Show all (Shift+H)
      </button>
      <button onClick={onFocused((id) => actions.ungroup(id))}>Ungroup (U)</button>
      <button onClick={() => actions.moveOn()}>Next group (N)</button>
      <button
        className="delete"
        title="Shift+D"
        onClick={() => actions.deleteRest()}
        disabled={blocker !== null}
      >
        Delete the rest ({photoIds.length}
        {hidden})
      </button>
      {blocker && <span className="blocker">{blocker}</span>}
    </div>
  )
}
