import { useMemo, useState } from 'react'

type PhotoIds = readonly string[]

export interface PhotoSelection {
  selectedIds: ReadonlySet<string>
  toggle(photoId: string): void
  /** Adds every photo from the last one toggled to this one, whichever comes first. */
  selectTo(photoId: string): void
  clear(): void
}

/** The photos selected in the grid. One that leaves the grid is no longer selected. */
export function usePhotoSelection(photoIds: PhotoIds, startSelectedIds: PhotoIds): PhotoSelection {
  const [chosenIds, setChosenIds] = useState<ReadonlySet<string>>(() => new Set(startSelectedIds))
  const [lastId, setLastId] = useState<string | null>(null)
  const selectedIds = useMemo(() => keepListed(chosenIds, photoIds), [chosenIds, photoIds])
  const toggle = (photoId: string) => {
    const others = [...selectedIds].filter((id) => id !== photoId)
    setChosenIds(new Set(selectedIds.has(photoId) ? others : [...others, photoId]))
    setLastId(photoId)
  }
  const selectTo = (photoId: string) => {
    const range = getRange(photoIds, lastId ?? photoId, photoId)
    setChosenIds(new Set([...selectedIds, ...range]))
  }
  const clear = () => {
    setChosenIds(new Set())
    setLastId(null)
  }
  return { selectedIds, toggle, selectTo, clear }
}

function keepListed(chosenIds: ReadonlySet<string>, photoIds: readonly string[]): Set<string> {
  return new Set(photoIds.filter((id) => chosenIds.has(id)))
}

/** From one photo to the other, whichever comes first. Only the second when the first has gone. */
function getRange(photoIds: readonly string[], fromId: string, toId: string): readonly string[] {
  const ends = [fromId, toId].map((id) => photoIds.indexOf(id)).filter((index) => index >= 0)
  return photoIds.slice(Math.min(...ends), Math.max(...ends) + 1)
}
