import { useMemo, useState } from 'react'
import type { PageApi } from '../../../page-api'
import type { Photo } from '../../../wire/models/photo'
import type { CullSession } from '../../session/cull-session'
import { useShortcuts } from '../shortcuts/use-shortcuts'
import { CropActions } from './crop-actions'
import { CropDraft } from './crop-draft'
import { useCropStart } from './use-crop-start'
import { useLightsOut } from './use-lights-out'

export interface CropToolPorts {
  api: PageApi
  session: CullSession
  photo: Photo
  onClose: () => void
}

export type CropTool = ReturnType<typeof useCropTool>

/** All that the crop tool shows, and does with keys. */
export function useCropTool({ api, session, photo, onClose }: CropToolPorts) {
  const { start, failure } = useCropStart(api, photo.id)
  const opened = useMemo(() => start && CropDraft.open(start), [start])
  const [changed, setChanged] = useState<CropDraft | null>(null)
  const draft = changed ?? opened
  const actions = new CropActions(
    session,
    photo.id,
    (changeDraftFn) => setChanged((last) => opened && changeDraftFn(last ?? opened)),
    onClose,
  )
  const { isLightsOut, shortcut } = useLightsOut()
  const pane = useShortcuts([...actions.buildShortcuts(draft), shortcut])
  const blocker = actions.findBlocker(draft)
  const isSaving = session.isMoving
  return { start, draft, failure, actions, pane, blocker, isSaving, isLightsOut }
}
