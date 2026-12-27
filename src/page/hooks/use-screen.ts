import { useEffect, useState } from 'react'
import type { CullSession } from '../session/cull-session'
import type { GridPlace } from './grid/drawing/grid-place'
import type { Comparison } from './side-by-side/comparison'
import { GroupComparison } from './side-by-side/group-comparison'
import { SelectionComparison } from './side-by-side/selection-comparison'

type PhotoIds = readonly string[]

interface Place {
  screen: 'grid' | 'compare' | 'photo'
  /** Kept on going back, so that the grid starts at the photo last viewed. */
  viewedId: string | null
  /** Of a group, those it had when opened. */
  comparedIds: PhotoIds
  isGroup: boolean
}

interface ComparisonPorts {
  onOpenNext: (groupIds: PhotoIds) => void
  onChange: (photoIds: PhotoIds) => void
  onClose: () => void
}

const START: Place = { screen: 'grid', viewedId: null, comparedIds: [], isGroup: false }

const leaveCompare = (place: Place): Place =>
  place.screen === 'compare' ? { ...place, screen: 'grid' } : place

const leaveComparing =
  (comparedIds: PhotoIds) =>
  (now: Place): Place =>
    now.comparedIds === comparedIds ? leaveCompare(now) : now

/** Which view of the album shows. Comparing ends when no photos are left to compare. */
export function useScreen(session: CullSession) {
  const [place, setPlace] = useState(START)
  const showGroup = (groupIds: PhotoIds) => setPlace(buildComparePlace(groupIds, true))
  const comparison = buildComparison(session, place, {
    onOpenNext: showGroup,
    onChange: (comparedIds) => setPlace({ ...place, comparedIds }),
    // A delete that finishes late must not close another comparison opened since.
    onClose: () => setPlace(leaveComparing(place.comparedIds)),
  })
  const hasComparison = comparison !== null

  useEffect(() => {
    if (!hasComparison) setPlace(leaveCompare)
  }, [hasComparison])

  return {
    ...{ screen: place.screen, viewedId: place.viewedId, comparison, showGroup },
    ...useGridPlace(place),
    showGrid: () => setPlace({ ...place, screen: 'grid' }),
    showPhotos: (photoIds: PhotoIds) => setPlace(buildPlace(photoIds)),
    /** Does nothing once another photo or view shows. With no next photo, the grid shows. */
    replaceViewed: (from: string, to: string | null) => setPlace(replaceViewed(from, to)),
  }
}

/** Where the grid was when last left. */
function useGridPlace({ viewedId, comparedIds }: Place) {
  const [gridPlace, setGridPlace] = useState<GridPlace | null>(null)
  const returnPlace = gridPlace?.setCompared(comparedIds) ?? null
  return {
    /** Null after viewing one photo, which the grid scrolls to instead. */
    returnPlace: viewedId === null ? returnPlace : null,
    keepGridPlace: (kept: GridPlace) => setGridPlace(kept),
  }
}

/** One photo fills the window, and more show side by side. */
function buildPlace(photoIds: PhotoIds): Place {
  if (photoIds.length > 1) return buildComparePlace(photoIds, false)
  return { screen: 'photo', viewedId: photoIds[0], comparedIds: [], isGroup: false }
}

const replaceViewed =
  (fromId: string, nextId: string | null) =>
  (now: Place): Place => {
    if (now.screen !== 'photo' || now.viewedId !== fromId) return now
    return nextId === null ? { ...now, screen: 'grid', viewedId: null } : buildPlace([nextId])
  }

function buildComparePlace(comparedIds: PhotoIds, isGroup: boolean): Place {
  return { screen: 'compare', viewedId: null, comparedIds, isGroup }
}

function buildComparison(
  session: CullSession,
  { comparedIds, isGroup }: Place,
  ports: ComparisonPorts,
): Comparison | null {
  if (isGroup) return buildGroupComparison(session, comparedIds, ports)
  const albumIds = new Set(session.state.album.photos.map(({ id }) => id))
  const leftIds = comparedIds.filter((id) => albumIds.has(id))
  if (leftIds.length === 0) return null
  return new SelectionComparison(session, leftIds, ports.onChange, ports.onClose)
}

/**
 * The session selects the next group by itself once this one has gone. Groups never share a photo,
 * so a current group with none of those opened is another, which must not open by itself.
 */
function buildGroupComparison(
  session: CullSession,
  openedIds: PhotoIds,
  { onOpenNext }: ComparisonPorts,
): Comparison | null {
  const group = session.state.getCurrentGroup()
  if (!group?.photoIds.some((id) => openedIds.includes(id))) return null
  return new GroupComparison(session, group, onOpenNext)
}
