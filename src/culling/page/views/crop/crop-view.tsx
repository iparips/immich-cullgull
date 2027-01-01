import { type CropToolPorts, useCropTool } from '../../hooks/crop/use-crop-tool'
import { ShortcutsPane } from '../../../../shared/keyboard'
import { CropStage } from './crop-stage'
import { CropToolbar } from './crop-toolbar'

/** The crop tool on one photo, filling the window. */
export function CropView(props: CropToolPorts) {
  const tool = useCropTool(props)
  const { start, draft, failure, actions, pictureId, isSaving, lights } = tool
  return (
    <section className="compare crop">
      <CropToolbar tool={tool} isLivePhoto={start?.isLivePhoto ?? false} />
      <ShortcutsPane {...tool.pane} />
      {start && draft ? (
        <CropStage
          photo={props.photo}
          {...{ pictureId, start, draft, isSaving }}
          isLightsOut={lights.isLightsOut}
          onChange={(changeDraftFn) => actions.change(changeDraftFn)}
        />
      ) : (
        <p className="blocker">{failure ?? 'Opening the photo'}</p>
      )}
    </section>
  )
}
