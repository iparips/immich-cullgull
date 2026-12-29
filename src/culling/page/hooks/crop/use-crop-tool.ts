import { useEffect, useMemo, useState } from 'react'
import type { PageApi } from '../../../page-api'
import type { Photo } from '../../../../shared/wire/models/photo'
import type { CullSession } from '../../session/cull-session'
import { EarlierCrop } from '../../session/crops/earlier-crop'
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

/** A photo that a crop made opens as its original, with that crop's frame, while it can be read. */
function useOpenedDraft({ api, session, photo }: CropToolPorts) {
  const earlier = EarlierCrop.find(session, photo.id)
  const pictureId = earlier?.originalId ?? photo.id
  const { start, failure } = useCropStart(api, pictureId)
  const frame = earlier?.frame ?? null
  const opened = useMemo(
    () => start && CropDraft.open({ ...start, savedFrame: frame ?? start.savedFrame }),
    [start, frame],
  )
  const hasLostOriginal = failure !== null && pictureId !== photo.id
  useEffect(() => {
    if (hasLostOriginal) session.forgetEarlierCrop(photo.id)
  }, [hasLostOriginal, session, photo.id])
  return { pictureId, start, failure: hasLostOriginal ? null : failure, opened }
}

/** All that the crop tool shows, and does with keys. */
export function useCropTool(ports: CropToolPorts) {
  const { session, photo, onClose } = ports
  const { opened, ...source } = useOpenedDraft(ports)
  const [changed, setChanged] = useState<CropDraft | null>(null)
  const draft = changed ?? opened
  const actions = new CropActions(
    session,
    photo.id,
    (changeDraftFn) => setChanged((last) => opened && changeDraftFn(last ?? opened)),
    onClose,
  )
  const lights = useLightsOut()
  const pane = useShortcuts([...actions.buildShortcuts(draft), lights.shortcut])
  const blocker = actions.findBlocker(draft)
  const isSaving = session.isMoving
  return { ...source, draft, actions, pane, blocker, isSaving, lights }
}
