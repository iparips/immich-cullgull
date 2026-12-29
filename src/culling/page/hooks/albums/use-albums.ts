import { useEffect, useState } from 'react'
import type { PageApi } from '../../../page-api'
import type { AlbumSummary } from '../../../../shared/wire/models/album-summary'

/** Albums are null while being read, or when they cannot be. */
export function useAlbums(api: PageApi) {
  const [albums, setAlbums] = useState<AlbumSummary[] | null>(null)
  const [failure, setFailure] = useState<string | null>(null)

  useEffect(() => {
    api.listAlbums().then(setAlbums, (error: Error) => setFailure(error.message))
  }, [api])

  return { albums, failure }
}
