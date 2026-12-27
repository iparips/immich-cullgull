import type { PhotoGroup } from '../../../culling'
import type { PageApi } from '../../../page-api'
import type { CullSession } from '../../session/cull-session'
import { useFullSizePhotos } from '../use-full-size-photos'
import { usePhotoList } from '../use-photo-list'
import { useShortcuts } from '../use-shortcuts'
import { useViewport } from '../use-viewport'
import { CompareActions } from './compare-actions'

interface CompareViewPorts {
  api: PageApi
  session: CullSession
  group: PhotoGroup
  onClose: () => void
}

/** What the side-by-side view shows, and does with keys and clicks. */
export function useCompareView({ api, session, group, onClose }: CompareViewPorts) {
  const { grouped, shown } = getPhotos(session, group)
  const shownIds = shown.map(({ id }) => id)
  const list = usePhotoList(shownIds, null)
  const loader = useFullSizePhotos(api, grouped, shownIds.join(' '), session.fullSizePixelBudget)
  const controls = useViewport(list.listRef, shown, loader)
  const actions = new CompareActions(session, group, controls, onClose)
  useShortcuts({ ...list.arrowShortcuts, ...actions.buildShortcuts(list.focusedId) })
  const handleClick = list.buildClickHandler((photoId, action) => {
    if (action === 'pick') actions.togglePick(photoId)
    if (action === 'cull') actions.toggleCull(photoId)
  })
  return { list, shown, loader, actions, handleClick }
}

function getPhotos({ state }: CullSession, group: PhotoGroup) {
  const grouped = state.album.photos.filter(({ id }) => group.photoIds.includes(id))
  return { grouped, shown: grouped.filter(({ id }) => !state.album.culledIds.has(id)) }
}
