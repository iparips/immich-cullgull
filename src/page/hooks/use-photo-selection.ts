import { useState } from 'react'

/** The photos selected in the grid for grouping. */
export function usePhotoSelection() {
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set())
  const toggle = (photoId: string) => {
    const others = [...selectedIds].filter((id) => id !== photoId)
    setSelectedIds(new Set(selectedIds.has(photoId) ? others : [...others, photoId]))
  }
  return { selectedIds, toggle, clear: () => setSelectedIds(new Set()) }
}
