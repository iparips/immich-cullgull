import { useEffect, useState } from 'react'
import type { Shortcut } from '../keyboard'
import type { GridListing } from './drawing/grid-listing'
import type { GridPlace } from './drawing/grid-place'
import { GridScreen } from './drawing/grid-screen'
import {
  type PhotoReplacements,
  type PhotoSelection,
  usePhotoSelection,
} from './selection/use-photo-selection'
import { usePhotoList } from './use-photo-list'

interface PhotoGridPorts {
  /** The first photo with the focus. The first listed when null. */
  initialId: string | null
  /** Takes the focus whenever it changes, but not at the start. */
  startId: string | null
  /** Selected when the grid opens. */
  startSelectedIds: readonly string[]
  replacedPhotos?: PhotoReplacements
  /** Where the grid was when the user left it, or null to start afresh. */
  returnPlace: GridPlace | null
}

/** The focus and the selection of a grid of photos, and the arrows that move them. */
export function usePhotoGrid(listing: GridListing, ports: PhotoGridPorts) {
  const { photoIds } = listing
  const { initialId, startId } = ports
  const list = usePhotoList(photoIds, { initialId, startId, ...buildRowPorts(listing) })
  const selection = usePhotoSelection(photoIds, ports)
  return {
    list,
    selection,
    arrowShortcuts: buildArrowShortcuts(list, selection),
    returnPlace: useReturnPlace(ports.returnPlace),
  }
}

/** The next row comes from GridRows, since it may not be drawn. */
function buildRowPorts(listing: GridListing) {
  return {
    findInNextRowFn: (list: HTMLElement, index: number, direction: -1 | 1) =>
      GridScreen.measure(list, listing).rows.findInNextRow(index, direction),
  }
}

function buildArrowShortcuts(
  list: ReturnType<typeof usePhotoList>,
  selection: PhotoSelection,
): readonly Shortcut[] {
  return [
    ...list.arrowShortcuts,
    list.buildShiftArrowShortcut('Expand or reduce the selection', (fromId, toId) =>
      selection.moveRangeEnd(fromId, toId),
    ),
  ]
}

/** Null once the grid has shown, so that a new year or order starts at its focused photo. */
function useReturnPlace(place: GridPlace | null): GridPlace | null {
  const [returnPlace, setReturnPlace] = useState(place)
  useEffect(() => setReturnPlace(null), [])
  return returnPlace
}
