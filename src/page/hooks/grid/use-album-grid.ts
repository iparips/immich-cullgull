import { useMemo, useState } from 'react'
import { DEFAULT_GAP_SECONDS } from '../../../culling'
import type { CullSession } from '../../session/cull-session'
import { usePhotoList } from '../use-photo-list'
import { useShortcuts } from '../use-shortcuts'
import { GridActions, type ScreenOpeners } from './grid-actions'
import { usePhotoSelection } from './use-photo-selection'

/** What the album grid does with keys and clicks. */
export function useAlbumGrid(session: CullSession, screens: ScreenOpeners) {
  const { album } = session.state
  const [gapText, setGapText] = useState(String(DEFAULT_GAP_SECONDS))
  const photoIds = useMemo(() => album.photos.map(({ id }) => id), [album.photos])
  const list = usePhotoList(photoIds, session.state.getCurrentGroup()?.photoIds[0] ?? null)
  const selection = usePhotoSelection()
  const actions = new GridActions(session, selection, gapText, screens)
  useShortcuts({ ...list.arrowShortcuts, ...actions.buildShortcuts(list.focusedId) })
  const handleClick = list.buildClickHandler((id, action) => actions.handleClick(id, action))
  return { list, gapText, setGapText, selection, actions, handleClick }
}
