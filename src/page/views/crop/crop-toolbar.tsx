import type { CropTool } from '../../hooks/crop/use-crop-tool'
import { ControlSection } from '../sections/control-section'
import { ShapeButtons } from './shape-buttons'

export function CropToolbar({ tool }: { tool: CropTool }) {
  const { draft, actions, pane, blocker, isSaving } = tool
  return (
    <div className="toolbar">
      <button onClick={() => actions.close()} disabled={isSaving}>
        Cancel (Esc)
      </button>
      <button onClick={() => actions.reset()} disabled={isSaving || !draft?.isChanged}>
        Reset (R)
      </button>
      <button className="link" onClick={pane.toggle} disabled={isSaving}>
        Shortcuts (?)
      </button>
      {draft && (
        <ShapeButtons
          draft={draft}
          isDisabled={isSaving}
          onChoose={(changeDraftFn) => actions.change(changeDraftFn)}
        />
      )}
      <ControlSection kind="Commit">
        <button
          title={blocker ?? undefined}
          disabled={blocker !== null}
          onClick={() => actions.save(draft)}
        >
          {isSaving ? 'Saving' : 'Save (Enter)'}
        </button>
      </ControlSection>
    </div>
  )
}
