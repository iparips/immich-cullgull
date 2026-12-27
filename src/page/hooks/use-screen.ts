import { useEffect, useState } from 'react'
import type { CullSession } from '../session/cull-session'
import type { Comparison } from './side-by-side/comparison'
import { GroupComparison } from './side-by-side/group-comparison'
import { SelectionComparison } from './side-by-side/selection-comparison'

type PhotoIds = readonly string[]

interface Place {
  screen: 'grid' | 'compare' | 'photo'
  /** Kept on going back, so that the grid starts at the photo last viewed. */
  viewedId: string | null
  /** Null while a group is compared, rather than photos selected in the grid. */
  comparedIds: PhotoIds | null
}

const leaveCompare = (place: Place): Place =>
  place.screen === 'compare' ? { ...place, screen: 'grid' } : place

/** Which view of the album shows. Comparing ends when no photos are left to compare. */
export function useScreen(session: CullSession) {
  const [place, setPlace] = useState<Place>({ screen: 'grid', viewedId: null, comparedIds: null })
  const comparison = buildComparison(session, place.comparedIds, (comparedIds) =>
    setPlace({ ...place, comparedIds }),
  )
  const hasComparison = comparison !== null

  useEffect(() => {
    if (!hasComparison) setPlace(leaveCompare)
  }, [hasComparison])

  return {
    screen: place.screen,
    viewedId: place.viewedId,
    comparison,
    showGrid: () => setPlace({ ...place, screen: 'grid' }),
    showGroup: () => setPlace({ screen: 'compare', viewedId: null, comparedIds: null }),
    showPhotos: (photoIds: PhotoIds) => setPlace(buildPlace(photoIds)),
  }
}

/** One photo fills the window, and more show side by side. */
function buildPlace(photoIds: PhotoIds): Place {
  const isAlone = photoIds.length === 1
  return {
    screen: isAlone ? 'photo' : 'compare',
    viewedId: photoIds[0],
    comparedIds: isAlone ? null : photoIds,
  }
}

function buildComparison(
  session: CullSession,
  comparedIds: PhotoIds | null,
  onChange: (photoIds: string[]) => void,
): Comparison | null {
  const { state } = session
  if (comparedIds === null) {
    const group = state.getCurrentGroup()
    return group && new GroupComparison(session, group)
  }
  const albumIds = new Set(state.album.photos.map(({ id }) => id))
  const leftIds = comparedIds.filter((id) => albumIds.has(id))
  return leftIds.length === 0 ? null : new SelectionComparison(session, leftIds, onChange)
}
