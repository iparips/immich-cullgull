import { useEffect, useMemo, useState } from 'react'
import { type CullAlbum, DEFAULT_GAP_SECONDS } from '../../../culling'
import type { CullSession } from '../../session/cull-session'
import { usePhotoList } from '../use-photo-list'
import { useShortcuts } from '../use-shortcuts'
import { GridActions, type ScreenOpeners } from './grid-actions'
import { usePhotoSelection } from './use-photo-selection'

export interface AlbumGridPorts extends ScreenOpeners {
  session: CullSession
  /** The photo last seen outside the grid, where it starts. */
  viewedId: string | null
  isUnpickedOnly: boolean
}

/** What the album grid shows, and does with keys and clicks. */
export function useAlbumGrid({ session, viewedId, isUnpickedOnly, ...screens }: AlbumGridPorts) {
  const { album } = session.state
  const [gapText, setGapText] = useState(String(DEFAULT_GAP_SECONDS))
  const listed = useMemo(() => album.getListedPhotos(isUnpickedOnly, null), [album, isUnpickedOnly])
  const photoIds = useMemo(() => listed.map(({ id }) => id), [listed])
  const list = usePhotoList(photoIds, session.state.getCurrentGroup()?.photoIds[0] ?? null)
  const selection = usePhotoSelection(photoIds)
  useEffect(() => {
    if (viewedId !== null) list.focus(findNearestListed(album, photoIds, viewedId))
  }, [])
  const actions = new GridActions(session, selection, gapText, screens)
  useShortcuts({ ...list.arrowShortcuts, ...actions.buildShortcuts(list.focusedId) })
  return {
    ...{ listed, list, gapText, setGapText, selection, actions },
    handleClick: list.buildClickHandler((...click) => actions.handleClick(...click)),
    handleDoubleClick: list.buildClickHandler((id, action) =>
      actions.handleDoubleClick(id, action),
    ),
  }
}

/** The photo itself, or the next one listed when it was picked and only the unpicked show. */
function findNearestListed({ photos }: CullAlbum, listedIds: string[], photoId: string): string {
  const listed = new Set(listedIds)
  const index = photos.findIndex(({ id }) => id === photoId)
  return photos.slice(Math.max(0, index)).find(({ id }) => listed.has(id))?.id ?? photoId
}
