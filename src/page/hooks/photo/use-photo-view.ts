import { type MouseEvent, useRef } from 'react'
import type { PageApi } from '../../../page-api'
import type { Photo } from '../../../wire/models/photo'
import type { CullSession } from '../../session/cull-session'
import { useFullSizePhotos } from '../use-full-size-photos'
import { useShortcuts } from '../use-shortcuts'
import { useViewport } from '../use-viewport'
import { PhotoActions, type PhotoScreens } from './photo-actions'

export interface PhotoViewPorts extends PhotoScreens {
  api: PageApi
  session: CullSession
  photo: Photo
}

/** What the view of one photo shows, and does with keys and clicks. */
export function usePhotoView({ api, session, photo, ...screens }: PhotoViewPorts) {
  const areaRef = useRef<HTMLUListElement>(null)
  // A video has no full-size picture to load.
  const loaded = photo.isVideo ? [] : [photo]
  const loader = useFullSizePhotos(api, loaded, photo.id, session.fullSizePixelBudget)
  const controls = useViewport(areaRef, [photo], loader)
  const actions = new PhotoActions(session, photo, controls, screens)
  useShortcuts(actions.buildShortcuts())
  const handleClick = (event: MouseEvent) => {
    const button = (event.target as Element).closest<HTMLElement>('[data-action]')
    if (button?.dataset.action === 'pick') actions.togglePick()
    if (button?.dataset.action === 'cull') actions.toggleCull()
  }
  return { areaRef, loader, actions, handleClick }
}
