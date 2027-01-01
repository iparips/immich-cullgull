import { useState } from 'react'
import type { ReplacedPhotos } from '../session/crops/replaced-photos'
import type { GridPlace } from '../../../shared/photo-grid'

type PhotoIds = readonly string[]

/** What showed after the grid. */
export interface LastView {
  viewedId: string | null
  comparedIds: PhotoIds
  keepsSelection: boolean
}

/** Where the grid was when last left, and what was selected in it. */
export function useGridPlace(
  { viewedId, comparedIds, keepsSelection }: LastView,
  replacedPhotos: ReplacedPhotos,
) {
  const [gridPlace, setGridPlace] = useState<GridPlace | null>(null)
  const [selectedIds, setSelectedIds] = useState<PhotoIds>([])
  const returnPlace = gridPlace?.setCompared(comparedIds) ?? null
  return {
    /** Null after viewing one photo, which the grid scrolls to instead. */
    returnPlace: viewedId === null ? returnPlace : null,
    startSelectedIds: keepsSelection ? selectedIds.map((id) => replacedPhotos.find(id)) : [],
    keepGridPlace: (kept: GridPlace, keptSelectedIds: PhotoIds) => {
      setGridPlace(kept)
      setSelectedIds(keptSelectedIds)
    },
  }
}
