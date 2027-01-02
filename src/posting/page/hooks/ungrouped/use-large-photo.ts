import { useState } from 'react'
import type { GridListing, usePhotoGrid } from '../../../../shared/photo-grid'

export interface LargePhotoState {
  isLarge: boolean
  /** Moves the focus there first. */
  openLarge: (photoId: string) => void
  closeLarge: () => void
  /** To the photo before or after, in the grid. Stays at either end. */
  moveLarge: (step: -1 | 1) => void
}

/** The photo with the grid's focus, over the whole window. */
export function useLargePhoto(
  { photoIds }: GridListing,
  list: ReturnType<typeof usePhotoGrid>['list'],
): LargePhotoState {
  const { focusedId } = list
  const [isOpen, setIsOpen] = useState(false)
  // Or it would open by itself once the grid has photos again.
  if (isOpen && focusedId === null) setIsOpen(false)
  return {
    isLarge: isOpen && focusedId !== null,
    openLarge: (photoId) => {
      list.focus(photoId)
      setIsOpen(true)
    },
    closeLarge: () => setIsOpen(false),
    moveLarge: (step) => {
      const nextId = photoIds[photoIds.indexOf(focusedId ?? '') + step]
      if (nextId !== undefined) list.focus(nextId)
    },
  }
}
