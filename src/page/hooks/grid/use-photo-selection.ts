import { useMemo, useState } from 'react'
import type { ReplacedPhotos } from '../../session/crops/replaced-photos'
import type { SessionContents } from '../../session/cull-session'

type PhotoIds = readonly string[]

export interface PhotoSelection {
  selectedIds: ReadonlySet<string>
  toggle(photoId: string): void
  /** Adds every photo from the last one clicked to this one, whichever comes first. */
  selectTo(photoId: string): void
  clear(): void
}

interface SelectionPorts {
  startSelectedIds: PhotoIds
  /** A photo that took a selected one's place is selected too. */
  session: Pick<SessionContents, 'replacedPhotos'>
}

/** The photos selected in the grid. One that leaves the grid is no longer selected. */
export function usePhotoSelection(photoIds: PhotoIds, ports: SelectionPorts): PhotoSelection {
  const [chosenIds, setChosenIds] = useState<Iterable<string>>(ports.startSelectedIds)
  const [lastId, setLastId] = useState<string | null>(null)
  const selectedIds = useSelectedIds(chosenIds, photoIds, ports.session.replacedPhotos)
  const toggle = (photoId: string) => {
    setChosenIds(toggleId(selectedIds, photoId))
    setLastId(photoId)
  }
  const selectTo = (photoId: string) => {
    const listedLastId = photoIds.find((id) => id === lastId)
    const fromId = listedLastId ?? findNearestSelected(photoIds, selectedIds, photoId)
    setChosenIds(new Set([...selectedIds, ...getRange(photoIds, fromId, photoId)]))
    setLastId(photoId)
  }
  const clear = () => {
    setChosenIds(new Set())
    setLastId(null)
  }
  return { selectedIds, toggle, selectTo, clear }
}

function useSelectedIds(
  chosenIds: Iterable<string>,
  photoIds: PhotoIds,
  replacedPhotos: ReplacedPhotos,
): ReadonlySet<string> {
  return useMemo(() => {
    const shownIds = [...chosenIds].map((id) => replacedPhotos.find(id))
    return keepListed(new Set(shownIds), photoIds)
  }, [chosenIds, photoIds, replacedPhotos])
}

function toggleId(selectedIds: ReadonlySet<string>, photoId: string): Set<string> {
  const others = [...selectedIds].filter((id) => id !== photoId)
  return new Set(selectedIds.has(photoId) ? others : [...others, photoId])
}

function keepListed(chosenIds: ReadonlySet<string>, photoIds: readonly string[]): Set<string> {
  return new Set(photoIds.filter((id) => chosenIds.has(id)))
}

/** Where a range starts when the last click is unknown, as after viewing a photo. */
function findNearestSelected(
  photoIds: readonly string[],
  selectedIds: ReadonlySet<string>,
  photoId: string,
): string {
  const index = photoIds.indexOf(photoId)
  const distances = photoIds.flatMap((id, place) =>
    selectedIds.has(id) ? [{ id, distance: Math.abs(place - index) }] : [],
  )
  return distances.sort((one, other) => one.distance - other.distance)[0]?.id ?? photoId
}

/** From one photo to the other, whichever comes first. */
function getRange(photoIds: readonly string[], fromId: string, toId: string): readonly string[] {
  const ends = [fromId, toId].map((id) => photoIds.indexOf(id))
  return photoIds.slice(Math.min(...ends), Math.max(...ends) + 1)
}
