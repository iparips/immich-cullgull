import { useMemo, useState } from 'react'
import { type CullAlbum, DEFAULT_GAP_SECONDS, type PhotoOrder } from '../../../rules'
import type { CullSession } from '../../session/cull-session'
import {
  GridListing,
  type GridPlace,
  type usePhotoList,
  usePhotoGrid,
} from '../../../../shared/photo-grid'
import { useShortcuts } from '../../../../shared/keyboard'
import { GridActions } from './grid-actions'
import type { GridArrangement } from './grid-arrangement'
import { GridOpener, type ScreenOpeners } from './grid-opener'
import { buildScreens } from './leaving-screens'
import { useSelectedGroupStart } from './use-selected-group-start'

export interface AlbumGridPorts extends ScreenOpeners {
  session: CullSession
  /** The photo last seen outside the grid, where it starts. */
  viewedId: string | null
  arrangement: GridArrangement
  /** Where the grid was when the user left it, or null to start afresh. */
  returnPlace: GridPlace | null
  /** Selected when the grid opens. */
  startSelectedIds: readonly string[]
  /** Told before the grid gives way to another view. */
  onLeave: (place: GridPlace, selectedIds: readonly string[]) => void
}

export type AlbumGridState = ReturnType<typeof useAlbumGrid>

/** What the album grid shows, and does with keys and clicks. */
export function useAlbumGrid(ports: AlbumGridPorts) {
  const { session, arrangement } = ports
  const [gapText, setGapText] = useState(String(DEFAULT_GAP_SECONDS))
  const listing = useListing(session.state.album, arrangement)
  const { photoIds } = listing
  const [initialId] = useState(() => findInitialId(ports, photoIds))
  const startId = useSelectedGroupStart(session)
  const { replacedPhotos } = session
  const grid = usePhotoGrid(listing, { ...ports, initialId, startId, replacedPhotos })
  const { list, selection, arrowShortcuts, returnPlace } = grid
  const screens = buildScreens(ports, listing, list, selection.selectedIds)
  const opener = new GridOpener(session, selection.selectedIds, list.focusedId, screens)
  const actions = new GridActions(session, selection, opener, buildArranging(ports, gapText))
  const pane = useShortcuts([...arrowShortcuts, ...actions.buildShortcuts(list.focusedId)])
  return {
    ...{ listing, list, gapText, setGapText, selection, opener, actions, pane, returnPlace },
    sortPhotos: buildSortHandler(session, photoIds, list.focus),
    ...buildClickHandlers(list, actions),
  }
}

function buildArranging({ arrangement }: AlbumGridPorts, gapText: string) {
  return { gapText, year: arrangement.filter.year }
}

function buildClickHandlers(
  list: Pick<ReturnType<typeof usePhotoList>, 'buildClickHandler'>,
  actions: GridActions,
) {
  return {
    handleClick: list.buildClickHandler((...click) => actions.handleClick(...click)),
    handleDoubleClick: list.buildClickHandler((id, action) =>
      actions.handleDoubleClick(id, action),
    ),
  }
}

/** The first photo with the focus, or null for the first one listed. */
function findInitialId(ports: AlbumGridPorts, photoIds: readonly string[]): string | null {
  const { session, viewedId, returnPlace } = ports
  const viewedOrNext = viewedId && findNearestListed(session.state.album, photoIds, viewedId)
  return returnPlace?.findFocus(photoIds) ?? viewedOrNext ?? getSelectedGroupStart(session)
}

function getSelectedGroupStart({ state }: CullSession): string | null {
  return state.getCurrentGroup()?.photoIds[0] ?? null
}

/** Starts again from the top, which is where the last photo of the old order goes. */
function buildSortHandler(
  session: CullSession,
  photoIds: readonly string[],
  focusFn: (photoId: string) => void,
) {
  return (order: PhotoOrder) => {
    if (session.isMoving) return
    session.update((state) => state.sortPhotos(order))
    focusFn(photoIds[photoIds.length - 1])
  }
}

function useListing(album: CullAlbum, { filter, isByMonth }: GridArrangement): GridListing {
  const photos = useMemo(() => album.getListedPhotos(filter, null), [album, filter])
  return useMemo(() => GridListing.build(photos, isByMonth), [photos, isByMonth])
}

/** The photo itself, or the next one listed when the filter now hides it. */
function findNearestListed(
  { photos }: CullAlbum,
  listedIds: readonly string[],
  photoId: string,
): string {
  const listed = new Set(listedIds)
  const index = photos.findIndex(({ id }) => id === photoId)
  return photos.slice(Math.max(0, index)).find(({ id }) => listed.has(id))?.id ?? photoId
}
