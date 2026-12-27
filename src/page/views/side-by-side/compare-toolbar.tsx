import type { PhotoGroup } from '../../../culling'
import type { CompareActions } from '../../hooks/side-by-side/compare-actions'

interface CompareToolbarProps {
  group: PhotoGroup
  focusedId: string | null
  actions: CompareActions
}

export function CompareToolbar({ group, focusedId, actions }: CompareToolbarProps) {
  const { photoIds, culledCount } = actions.rest
  const blocker = actions.findDeleteBlocker()
  const culled = culledCount > 0 ? `, ${culledCount} culled` : ''
  const onFocused = (actFn: (photoId: string) => void) => () => focusedId && actFn(focusedId)
  return (
    <div className="toolbar">
      <button onClick={() => actions.close()}>Back to the grid (Esc)</button>
      <span>
        {group.photoIds.length} photos, {culledCount} culled
      </span>
      <button onClick={onFocused((id) => actions.toggleCull(id))}>Cull (C)</button>
      <button onClick={() => actions.bringBackCulled()} disabled={culledCount === 0}>
        Bring back the culled (Shift+C)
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
        {culled})
      </button>
      {blocker && <span className="blocker">{blocker}</span>}
    </div>
  )
}
