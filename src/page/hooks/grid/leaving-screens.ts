import type { usePhotoList } from '../use-photo-list'
import type { GridListing } from './drawing/grid-listing'
import { GridPlace } from './drawing/grid-place'
import type { ScreenOpeners } from './grid-opener'

interface LeavingPorts extends ScreenOpeners {
  onLeave: (place: GridPlace, selectedIds: readonly string[]) => void
}

/** Measures where the grid is before another view takes its place. */
export function buildScreens(
  { onCompare, onView, onSummarise, onLeave }: LeavingPorts,
  listing: GridListing,
  { listRef, focusedId }: Pick<ReturnType<typeof usePhotoList>, 'listRef' | 'focusedId'>,
  selectedIds: ReadonlySet<string>,
): ScreenOpeners {
  const leave = () => {
    if (!listRef.current) return
    onLeave(GridPlace.measure(listRef.current, listing, focusedId), [...selectedIds])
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
