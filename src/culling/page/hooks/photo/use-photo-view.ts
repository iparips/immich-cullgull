import { useRef } from 'react'
import type { PageApi } from '../../../page-api'
import type { CullSession } from '../../session/cull-session'
import { useFullSizePhotos } from '../use-full-size-photos'
import { useShortcuts } from '../../../../shared/keyboard'
import { useViewport } from '../use-viewport'
import { type ListedPhoto, PhotoActions, type PhotoScreens } from './photo-actions'

export interface PhotoViewPorts extends PhotoScreens, ListedPhoto {
  api: PageApi
  session: CullSession
}

/** What the view of one photo shows, and does with keys. */
export function usePhotoView({ api, session, photo, listed, ...screens }: PhotoViewPorts) {
  const areaRef = useRef<HTMLUListElement>(null)
  // A video has no full-size picture to load.
  const loaded = photo.isVideo ? [] : [photo]
  const loader = useFullSizePhotos(api, loaded, photo.id, session.fullSizePixelBudget)
  const controls = useViewport(areaRef, [photo], loader)
  const actions = new PhotoActions(session, { photo, listed }, controls, screens)
  const pane = useShortcuts(actions.buildShortcuts())
  return { areaRef, loader, actions, pane }
}
