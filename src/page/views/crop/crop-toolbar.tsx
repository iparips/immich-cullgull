import type { CropTool } from '../../hooks/crop/use-crop-tool'
import { ControlSection } from '../sections/control-section'
import { ShapeButtons } from './shape-buttons'
import { TiltSlider } from './tilt-slider'

interface CropToolbarProps {
  tool: CropTool
  isLivePhoto: boolean
}

export function CropToolbar({ tool, isLivePhoto }: CropToolbarProps) {
  const { draft, actions, pane, blocker, isSaving, lights } = tool
  return (
    <div className="toolbar">
      <button onClick={() => actions.close()} disabled={isSaving}>
        Cancel (Esc)
      </button>
      <button onClick={() => actions.reset()} disabled={isSaving || !draft?.isChanged}>
        Reset (R)
      </button>
      <button
        title="Black out what the crop cuts off"
        aria-pressed={lights.isLightsOut}
        onClick={lights.toggle}
        disabled={isSaving || !draft}
      >
        Black out (L)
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
      {draft && (
        <TiltSlider
          tilt={draft.frame.tilt}
          isDisabled={isSaving}
          onTilt={(tilt) => actions.change((shown) => shown.setTilt(tilt))}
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
      <p className="blocker">{draft?.makesNewPhoto && describeNewPhoto(isLivePhoto)}</p>
    </div>
  )
}

function describeNewPhoto(isLivePhoto: boolean): string {
  const result = isLivePhoto ? 'a new photo without the motion' : 'a new photo'
  return `Saves ${result}, and archives the original.`
}
