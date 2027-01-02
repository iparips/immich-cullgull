import { useMemo } from 'react'
import { type ShortcutsPaneState, useBlurOnClick, useShortcuts } from '../../../../shared/keyboard'
import { GridListing, usePhotoGrid, usePhotoMenu } from '../../../../shared/photo-grid'
import type { Photo } from '../../../../shared/wire/models/photo'
import { UngroupedShortcuts } from './ungrouped-shortcuts'
import { type LargePhotoState, useLargePhoto } from './use-large-photo'

const START_AFRESH = { initialId: null, startId: null, startSelectedIds: [], returnPlace: null }

export interface UngroupedGrid extends LargePhotoState {
  listing: GridListing
  grid: ReturnType<typeof usePhotoGrid>
  menu: ReturnType<typeof usePhotoMenu>
  pane: ShortcutsPaneState
}

/** The focus, selection, menu, large view and keys of Ungrouped. */
export function useUngroupedGrid(photos: readonly Photo[]): UngroupedGrid {
  const listing = useMemo(() => GridListing.build(photos, true), [photos])
  const grid = usePhotoGrid(listing, START_AFRESH)
  const menu = usePhotoMenu(grid.selection.selectedIds)
  const large = useLargePhoto(listing, grid.list)
  const pane = useShortcuts(buildShortcuts(grid, large))
  useBlurOnClick()
  return { listing, grid, menu, pane, ...large }
}

/** No key of the grid acts behind the large photo. */
function buildShortcuts(
  { list, selection, arrowShortcuts }: UngroupedGrid['grid'],
  large: LargePhotoState,
) {
  if (large.isLarge) {
    return UngroupedShortcuts.buildForLarge({ move: large.moveLarge, close: large.closeLarge })
  }
  const { focusedId } = list
  const onFocused = (actFn: (photoId: string) => void) => () => {
    if (focusedId !== null) actFn(focusedId)
  }
  const keys = UngroupedShortcuts.buildForGrid({
    select: onFocused((photoId) => selection.toggle(photoId)),
    lookCloser: onFocused(large.openLarge),
    clear: () => selection.clear(),
  })
  return [...arrowShortcuts, ...keys]
}
