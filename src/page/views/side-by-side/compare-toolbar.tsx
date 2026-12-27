import type { ShortcutsPaneState } from '../../hooks/shortcuts/use-shortcuts'
import type { CompareActions } from '../../hooks/side-by-side/compare-actions'
import type { Comparison } from '../../hooks/side-by-side/comparison'
import type { CullSession } from '../../session/cull-session'
import { ActSection } from '../sections/act-section'
import { PhotoPlanSection } from '../sections/photo-plan-section'
import { UndoSection } from '../sections/undo-section'

interface CompareToolbarProps {
  session: CullSession
  comparison: Comparison
  /** Null when no photo is left in view. */
  focusedId: string | null
  actions: CompareActions
  pane: ShortcutsPaneState
}

export function CompareToolbar(props: CompareToolbarProps) {
  const { session, comparison, focusedId, actions, pane } = props
  const { album } = session.state
  const culledCount = actions.rest.culledIds.length
  const onFocused = (actFn: (photoId: string) => void) => {
    if (focusedId !== null) actFn(focusedId)
  }
  return (
    <div className="toolbar">
      <button onClick={() => actions.close()}>Back to the grid (Esc)</button>
      <span>
        {comparison.photoIds.length} photos, {culledCount} culled
      </span>
      {comparison.isGroup && <button onClick={() => actions.openNext()}>Next group (N)</button>}
      <button onClick={pane.toggle}>Shortcuts (?)</button>
      <PhotoPlanSection
        mark={focusedId === null ? null : album.getMark(focusedId)}
        onToggle={(mark) => onFocused((id) => actions.toggleMark(id, mark))}
        isFavourite={focusedId !== null && album.isFavourite(focusedId)}
        onToggleFavourite={() => onFocused((id) => actions.toggleFavourite(id))}
      >
        <button onClick={() => onFocused((id) => actions.takeOut(id))} disabled={!focusedId}>
          {comparison.isGroup ? 'Ungroup' : 'Take out'} (U)
        </button>
      </PhotoPlanSection>
      <ActSection actions={[...actions.moveActions, actions.buildArchive(focusedId)]} />
      <UndoSection session={session}>
        <button onClick={() => actions.bringBackCulled()} disabled={culledCount === 0}>
          Bring back the culled (Shift+X)
        </button>
      </UndoSection>
    </div>
  )
}
