import { useEffect, useMemo, useState } from 'react'
import { type CullAlbum, DEFAULT_GAP_SECONDS, type PhotoOrder } from '../../../culling'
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
  /** The only year shown, or null for every year. */
  year: number | null
}

/** What the album grid shows, and does with keys and clicks. */
export function useAlbumGrid({ session, viewedId, ...ports }: AlbumGridPorts) {
  const { isUnpickedOnly, year, ...screens } = ports
  const { album } = session.state
  const [gapText, setGapText] = useState(String(DEFAULT_GAP_SECONDS))
  const { listed, photoIds } = useListedPhotos(album, isUnpickedOnly, year)
  const list = usePhotoList(photoIds, session.state.getCurrentGroup()?.photoIds[0] ?? null)
  const selection = usePhotoSelection(photoIds)
  useStartAt(viewedId && findNearestListed(album, photoIds, viewedId), list.focus)
  const actions = new GridActions(session, selection, { gapText, year }, screens)
  useShortcuts({ ...list.arrowShortcuts, ...actions.buildShortcuts(list.focusedId) })
  return {
    ...{ listed, photoIds, list, gapText, setGapText, selection, actions },
    sortPhotos: buildSortHandler(session, photoIds, list.focus),
    handleClick: list.buildClickHandler((...click) => actions.handleClick(...click)),
    handleDoubleClick: list.buildClickHandler((id, action) =>
      actions.handleDoubleClick(id, action),
    ),
  }
}

function useStartAt(photoId: string | null, focusFn: (photoId: string) => void) {
  useEffect(() => {
    if (photoId !== null) focusFn(photoId)
  }, [])
}

/** Starts again from the top, which is where the last photo of the old order goes. */
function buildSortHandler(
  session: CullSession,
  photoIds: string[],
  focusFn: (photoId: string) => void,
) {
  return (order: PhotoOrder) => {
    if (session.isMoving) return
    session.update((state) => state.sortPhotos(order))
    focusFn(photoIds[photoIds.length - 1])
  }
}

function useListedPhotos(album: CullAlbum, isUnpickedOnly: boolean, year: number | null) {
  return useMemo(() => {
    const listed = album.getListedPhotos(isUnpickedOnly, null, year)
    return { listed, photoIds: listed.map(({ id }) => id) }
  }, [album, isUnpickedOnly, year])
}

/** The photo itself, or the next one listed when it was picked and only the unpicked show. */
function findNearestListed({ photos }: CullAlbum, listedIds: string[], photoId: string): string {
  const listed = new Set(listedIds)
  const index = photos.findIndex(({ id }) => id === photoId)
  return photos.slice(Math.max(0, index)).find(({ id }) => listed.has(id))?.id ?? photoId
}
