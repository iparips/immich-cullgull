import { useState } from 'react'

/** The photos selected in the grid for grouping. */
export function usePhotoSelection(photoIds: readonly string[]) {
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set())
  const [lastId, setLastId] = useState<string | null>(null)
  const toggle = (photoId: string) => {
    const others = [...selectedIds].filter((id) => id !== photoId)
    setSelectedIds(new Set(selectedIds.has(photoId) ? others : [...others, photoId]))
    setLastId(photoId)
  }
  /** Adds every photo from the last one toggled to this one, whichever comes first. */
  const selectTo = (photoId: string) => {
    const ends = [photoIds.indexOf(lastId ?? photoId), photoIds.indexOf(photoId)]
    const range = photoIds.slice(Math.min(...ends), Math.max(...ends) + 1)
    setSelectedIds(new Set([...selectedIds, ...range]))
  }
  const clear = () => {
    setSelectedIds(new Set())
    setLastId(null)
  }
  return { selectedIds, toggle, selectTo, clear }
}
