import { useEffect, useMemo, useState } from 'react'
import { type CullAlbum, DEFAULT_GAP_SECONDS, type PhotoOrder } from '../../../culling'
import type { CullSession } from '../../session/cull-session'
import { usePhotoList } from '../use-photo-list'
import { useShortcuts } from '../shortcuts/use-shortcuts'
import { GridListing } from './drawing/grid-listing'
import { GridPlace } from './drawing/grid-place'
import { GridScreen } from './drawing/grid-screen'
import { GridActions } from './grid-actions'
import type { GridArrangement } from './grid-arrangement'
import { GridOpener, type ScreenOpeners } from './grid-opener'
import { usePhotoSelection } from './use-photo-selection'
import { useSelectedGroupStart } from './use-selected-group-start'

export interface AlbumGridPorts extends ScreenOpeners {
  session: CullSession
  /** The photo last seen outside the grid, where it starts. */
  viewedId: string | null
  arrangement: GridArrangement
  onArrange: (arrangement: GridArrangement) => void
  /** Where the grid was when the user left it, or null to start afresh. */
  returnPlace: GridPlace | null
  /** Selected when the grid opens. */
  startSelectedIds: readonly string[]
  /** Told before the grid gives way to another view. */
  onLeave: (place: GridPlace) => void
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
  const list = usePhotoList(photoIds, { initialId, startId, ...buildRowPorts(listing) })
  const selection = usePhotoSelection(photoIds, ports.startSelectedIds)
  const screens = buildScreens(ports, listing, list)
  const opener = new GridOpener(session, selection.selectedIds, list.focusedId, screens)
  const actions = new GridActions(session, selection, opener, buildArranging(ports, gapText))
  const pane = useShortcuts([...list.arrowShortcuts, ...actions.buildShortcuts(list.focusedId)])
  return {
    ...{ listing, list, gapText, setGapText, selection, opener, actions, pane },
    returnPlace: useReturnPlace(ports.returnPlace),
    sortPhotos: buildSortHandler(session, photoIds, list.focus),
    ...buildClickHandlers(list, actions),
  }
}

/** The next row comes from GridRows, since it may not be drawn. */
function buildRowPorts(listing: GridListing) {
  return {
    findInNextRowFn: (list: HTMLElement, index: number, direction: -1 | 1) =>
      GridScreen.measure(list, listing).rows.findInNextRow(index, direction),
  }
}

function buildArranging({ arrangement, onArrange }: AlbumGridPorts, gapText: string) {
  const onToggleUnpicked = () => onArrange(arrangement.toggleUnpicked())
  return { gapText, year: arrangement.year, onToggleUnpicked }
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

/** Null once the grid has shown, so that a new year or order starts at its focused photo. */
function useReturnPlace(place: GridPlace | null): GridPlace | null {
  const [returnPlace, setReturnPlace] = useState(place)
  useEffect(() => setReturnPlace(null), [])
  return returnPlace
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

/** Measures where the grid is before another view takes its place. */
function buildScreens(
  { onCompare, onView, onSummarise, onLeave }: AlbumGridPorts,
  listing: GridListing,
  { listRef, focusedId }: Pick<ReturnType<typeof usePhotoList>, 'listRef' | 'focusedId'>,
): ScreenOpeners {
  const leave = () => {
    if (listRef.current) onLeave(GridPlace.measure(listRef.current, listing, focusedId))
  }
  const leaveThen = (openFn: (photoIds: readonly string[]) => void) => (ids: readonly string[]) => {
    leave()
    openFn(ids)
  }
  return {
    onCompare: leaveThen(onCompare),
    onView: leaveThen(onView),
    onSummarise: leaveThen(onSummarise),
  }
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

function useListing(album: CullAlbum, { filter, year, isByMonth }: GridArrangement): GridListing {
  const photos = useMemo(() => album.getListedPhotos(filter, null, year), [album, filter, year])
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
