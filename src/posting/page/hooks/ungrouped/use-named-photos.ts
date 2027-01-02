import { useState } from 'react'
import type { Photo } from '../../../../shared/wire/models/photo'

export interface NamedPhotosState {
  /** The photos the dialog names a group for. Null while it is closed. */
  namedPhotos: readonly Photo[] | null
  /** Opens the dialog, and null closes it. */
  nameGroup: (photoIds: readonly string[] | null) => void
}

/** Keeps the photos themselves, since they leave the grid before the dialog closes. */
export function useNamedPhotos(photos: readonly Photo[]): NamedPhotosState {
  const [namedPhotos, setNamedPhotos] = useState<readonly Photo[] | null>(null)
  const nameGroup = (photoIds: readonly string[] | null) => {
    const ids = new Set(photoIds)
    setNamedPhotos(photoIds && photos.filter(({ id }) => ids.has(id)))
  }
  return { namedPhotos, nameGroup }
}
