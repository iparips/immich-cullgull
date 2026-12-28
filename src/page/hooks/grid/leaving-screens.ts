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
  return {
    onCompare: buildLeaving(leave, onCompare),
    onView: buildLeaving(leave, onView),
    onSummarise: buildLeaving(leave, onSummarise),
  }
}

function buildLeaving<Opened>(leaveFn: () => void, openFn: (opened: Opened) => void) {
  return (opened: Opened) => {
    leaveFn()
    openFn(opened)
  }
}
