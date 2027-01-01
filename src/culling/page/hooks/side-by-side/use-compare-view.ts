import type { PageApi } from '../../../page-api'
import type { CullSession } from '../../session/cull-session'
import { useFullSizePhotos } from '../use-full-size-photos'
import { usePhotoList } from '../../../../shared/photo-grid'
import { useShortcuts } from '../../../../shared/keyboard'
import { useViewport } from '../use-viewport'
import { CompareActions } from './compare-actions'
import type { Comparison } from './comparison'

interface CompareViewPorts {
  api: PageApi
  session: CullSession
  comparison: Comparison
  onClose: () => void
}

/** What the side-by-side view shows, and does with keys and clicks. */
export function useCompareView({ api, session, comparison, onClose }: CompareViewPorts) {
  const { compared, shown } = getPhotos(session, comparison)
  const shownIds = shown.map(({ id }) => id)
  const list = usePhotoList(shownIds, { initialId: null, startId: null })
  // A video has no full-size picture to load.
  const loaded = compared.filter(({ isVideo }) => !isVideo)
  const loader = useFullSizePhotos(api, loaded, shownIds.join(' '), session.fullSizePixelBudget)
  const controls = useViewport(list.listRef, shown, loader)
  const actions = new CompareActions(session, comparison, controls, onClose)
  const pane = useShortcuts([...list.arrowShortcuts, ...actions.buildShortcuts(list.focusedId)])
  const handleClick = list.buildClickHandler((photoId, action) => {
    if (action === 'pick') actions.toggleMark(photoId, 'picked')
    if (action === 'cull') actions.toggleMark(photoId, 'culled')
    if (action === 'archive') actions.buildArchive(photoId).run()
    if (action === 'favourite') actions.toggleFavourite(photoId)
  })
  return { list, shown, loader, actions, pane, handleClick }
}

function getPhotos({ state }: CullSession, { photoIds }: Comparison) {
  const compared = state.album.photos.filter(({ id }) => photoIds.includes(id))
  return { compared, shown: compared.filter(({ id }) => !state.album.culledIds.has(id)) }
}
