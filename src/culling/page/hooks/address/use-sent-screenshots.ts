import { useEffect, useState } from 'react'
import type { CullAlbum } from '../../../rules'
import type { Photo } from '../../../../shared/wire/models/photo'
import type { AddressedKind } from '../../address/album-address'

/**
 * The photos being read into weekly picks. Null once another view shows. Holds the photos
 * themselves, since one deleted leaves the album while its picture still shows.
 */
export function useSentScreenshots(kind: AddressedKind, album: CullAlbum) {
  const [screenshots, setScreenshots] = useState<readonly Photo[] | null>(null)

  useEffect(() => {
    if (kind !== 'weekly-picks') setScreenshots(null)
  }, [kind])

  return {
    screenshots,
    /** In the album's order. */
    send: (photoIds: readonly string[]) => {
      const sentIds = new Set(photoIds)
      setScreenshots(album.photos.filter(({ id }) => sentIds.has(id)))
    },
  }
}
