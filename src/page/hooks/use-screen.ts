import { type Dispatch, type SetStateAction, useEffect, useState } from 'react'
import type { Photo } from '../../wire/models/photo'
import type { CullSession } from '../session/cull-session'
import type { Comparison } from './side-by-side/comparison'
import { GroupComparison } from './side-by-side/group-comparison'
import { SelectionComparison } from './side-by-side/selection-comparison'
import { useGridPlace } from './use-grid-place'

type PhotoIds = readonly string[]

interface Place {
  screen: 'grid' | 'compare' | 'photo' | 'weekly-picks'
  /** Kept on going back, so that the grid starts at the photo last viewed. */
  viewedId: string | null
  /** Of a group, those it had when opened. */
  comparedIds: PhotoIds
  /** Null for photos compared without a group. */
  groupId: string | null
  /** Sent to be read. Empty after any other view. */
  screenshots: readonly Photo[]
  /** Whether going back selects what was selected in the grid. Not after comparing. */
  keepsSelection: boolean
}

interface ComparisonPorts {
  onOpenNext: (groupId: string) => void
  onChange: (photoIds: PhotoIds) => void
  onClose: () => void
}

const START: Place = {
  screen: 'grid',
  viewedId: null,
  comparedIds: [],
  groupId: null,
  screenshots: [],
  keepsSelection: false,
}

const leaveCompare = (place: Place): Place =>
  place.screen === 'compare' ? { ...place, screen: 'grid' } : place

const leaveWeeklyPicks = (now: Place): Place =>
  now.screen === 'weekly-picks' ? { ...now, screen: 'grid' } : now

const leaveComparing =
  (comparedIds: PhotoIds) =>
  (now: Place): Place =>
    now.comparedIds === comparedIds ? leaveCompare(now) : now

/** Which view of the album shows. Comparing ends when no photos are left to compare. */
export function useScreen(session: CullSession) {
  const [place, setPlace] = useState(START)
  const showGroup = (groupId: string) => setPlace(buildGroupPlace(session, groupId))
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
    ...{ screen: place.screen, viewedId: place.viewedId, groupId: place.groupId },
    ...{ comparison, showGroup },
    ...useGridPlace(place),
    ...buildPlaceChanges(session, place, setPlace),
  }
}

function buildPlaceChanges(
  session: CullSession,
  place: Place,
  setPlaceFn: Dispatch<SetStateAction<Place>>,
) {
  return {
    showGrid: () => setPlaceFn({ ...place, screen: 'grid' }),
    showPhotos: (photoIds: PhotoIds) => setPlaceFn(buildPlace(photoIds)),
    /** Does nothing once another photo or view shows. With no next photo, the grid shows. */
    replaceViewed: (from: string, to: string | null) => setPlaceFn(replaceViewed(from, to)),
    screenshots: place.screenshots,
    showWeeklyPicks: (photoIds: PhotoIds) => setPlaceFn(buildWeeklyPicksPlace(session, photoIds)),
    /** Does nothing once another view shows, such as when a delete ends late. */
    closeWeeklyPicks: () => setPlaceFn(leaveWeeklyPicks),
  }
}

/** One photo fills the window, and more show side by side. */
function buildPlace(photoIds: PhotoIds): Place {
  if (photoIds.length > 1) return buildComparePlace(photoIds, null)
  return { ...START, screen: 'photo', viewedId: photoIds[0], keepsSelection: true }
}

const replaceViewed =
  (fromId: string, nextId: string | null) =>
  (now: Place): Place => {
    if (now.screen !== 'photo' || now.viewedId !== fromId) return now
    return nextId === null ? { ...now, screen: 'grid', viewedId: null } : buildPlace([nextId])
  }

function buildGroupPlace({ state }: CullSession, groupId: string): Place {
  return buildComparePlace(state.findGroup(groupId)?.photoIds ?? [], groupId)
}

function buildComparePlace(comparedIds: PhotoIds, groupId: string | null): Place {
  return { ...START, screen: 'compare', comparedIds, groupId }
}

/** Holds the photos themselves, since one deleted leaves the album while its picture still shows. */
function buildWeeklyPicksPlace({ state }: CullSession, photoIds: PhotoIds): Place {
  const sentIds = new Set(photoIds)
  const screenshots = state.album.photos.filter(({ id }) => sentIds.has(id))
  const sent = { comparedIds: photoIds, screenshots }
  return { ...START, screen: 'weekly-picks', ...sent, keepsSelection: true }
}

function buildComparison(
  session: CullSession,
  { comparedIds, groupId }: Place,
  ports: ComparisonPorts,
): Comparison | null {
  if (groupId !== null) return buildGroupComparison(session, groupId, ports)
  const albumIds = new Set(session.state.album.photos.map(({ id }) => id))
  const leftIds = comparedIds.filter((id) => albumIds.has(id))
  if (leftIds.length === 0) return null
  return new SelectionComparison(session, leftIds, ports.onChange, ports.onClose)
}

function buildGroupComparison(
  session: CullSession,
  groupId: string,
  { onOpenNext }: ComparisonPorts,
): Comparison | null {
  const group = session.state.findGroup(groupId)
  return group && new GroupComparison(session, group, onOpenNext)
}
