import type { CompareActions } from '../../hooks/side-by-side/compare-actions'
import type { Comparison } from '../../hooks/side-by-side/comparison'
import type { ShortcutsPaneState } from '../../hooks/shortcuts/use-shortcuts'
import { ActSection } from '../sections/act-section'

interface CompareToolbarProps {
  comparison: Comparison
  focusedId: string | null
  actions: CompareActions
  pane: ShortcutsPaneState
}

export function CompareToolbar({ comparison, focusedId, actions, pane }: CompareToolbarProps) {
  const culledCount = actions.rest.culledIds.length
  const onFocused = (actFn: (photoId: string) => void) => () => focusedId && actFn(focusedId)
  return (
    <div className="toolbar">
      <button onClick={() => actions.close()}>Back to the grid (Esc)</button>
      <span>
        {comparison.photoIds.length} photos, {culledCount} culled
      </span>
      <button onClick={onFocused((id) => actions.toggleCull(id))}>Cull (X)</button>
      <button onClick={onFocused((id) => actions.toggleArchive(id))}>Archive (Shift+A)</button>
      <button onClick={() => actions.bringBackCulled()} disabled={culledCount === 0}>
        Bring back the culled (Shift+X)
      </button>
      <button onClick={onFocused((id) => actions.takeOut(id))}>
        {comparison.isGroup ? 'Ungroup' : 'Take out'} (U)
      </button>
      {comparison.isGroup && <button onClick={() => actions.openNext()}>Next group (N)</button>}
      <button onClick={pane.toggle}>Shortcuts (?)</button>
      <ActSection actions={actions.moveActions} />
    </div>
  )
}
