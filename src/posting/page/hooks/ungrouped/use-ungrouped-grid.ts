import { useMemo } from 'react'
import { type ShortcutsPaneState, useBlurOnClick, useShortcuts } from '../../../../shared/keyboard'
import { GridListing, usePhotoGrid, usePhotoMenu } from '../../../../shared/photo-grid'
import type { Photo } from '../../../../shared/wire/models/photo'
import { UngroupedShortcuts } from './ungrouped-shortcuts'
import { type LargePhotoState, useLargePhoto } from './use-large-photo'
import { type NamedPhotosState, useNamedPhotos } from './use-named-photos'

const START_AFRESH = { initialId: null, startId: null, startSelectedIds: [], returnPlace: null }

interface UngroupedPorts {
  /** Whether a change or a refresh runs, when no group can be made. */
  isBusy: boolean
  /** Null when there is nothing to undo. */
  undoFn: (() => void) | null
}

export interface UngroupedGrid extends LargePhotoState, NamedPhotosState {
  listing: GridListing
  grid: ReturnType<typeof usePhotoGrid>
  menu: ReturnType<typeof usePhotoMenu>
  pane: ShortcutsPaneState
  /** Opens the dialog for the selected photos. Null when none is, or a change or a refresh runs. */
  groupFn: (() => void) | null
}

/** The focus, selection, menu, dialog, large view and keys of Ungrouped. */
export function useUngroupedGrid(photos: readonly Photo[], ports: UngroupedPorts): UngroupedGrid {
  const listing = useMemo(() => GridListing.build(photos, true), [photos])
  const grid = usePhotoGrid(listing, START_AFRESH)
  const { selectedIds } = grid.selection
  const menu = usePhotoMenu(selectedIds)
  const large = useLargePhoto(listing, grid.list)
  const naming = useNamedPhotos(photos)
  const canGroup = selectedIds.size > 0 && !ports.isBusy
  const groupFn = canGroup ? () => naming.nameGroup([...selectedIds]) : null
  const pane = useShortcuts(buildShortcuts(grid, large, { groupFn, undoFn: ports.undoFn }))
  useBlurOnClick()
  return { listing, grid, menu, pane, groupFn, ...large, ...naming }
}

/** No key of the grid acts behind the large photo. */
function buildShortcuts(
  { list, selection, arrowShortcuts }: UngroupedGrid['grid'],
  large: LargePhotoState,
  ports: Pick<UngroupedGrid, 'groupFn'> & Pick<UngroupedPorts, 'undoFn'>,
) {
  if (large.isLarge) {
    return UngroupedShortcuts.buildForLarge({ move: large.moveLarge, close: large.closeLarge })
  }
  const onFocused = (actFn: (photoId: string) => void) => () => {
    if (list.focusedId !== null) actFn(list.focusedId)
  }
  const keys = UngroupedShortcuts.buildForGrid({
    select: onFocused((photoId) => selection.toggle(photoId)),
    lookCloser: onFocused(large.openLarge),
    clear: () => selection.clear(),
    group: () => ports.groupFn?.(),
    undo: () => ports.undoFn?.(),
  })
  return [...arrowShortcuts, ...keys]
}
