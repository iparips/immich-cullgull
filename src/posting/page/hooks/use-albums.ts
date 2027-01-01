import { useEffect, useState } from 'react'
import type { AlbumSummary } from '../../../shared/wire/models/album-summary'
import type { PostsApi } from '../../page-api'

export interface Albums {
  /** By name. Empty until Immich answers. */
  albums: readonly AlbumSummary[]
  failure: string | null
}

/** The saved groups show without it. */
export function useAlbums(api: PostsApi): Albums {
  const [albums, setAlbums] = useState<readonly AlbumSummary[]>([])
  const [failure, setFailure] = useState<string | null>(null)
  useEffect(() => {
    const show = (found: AlbumSummary[]) =>
      setAlbums(found.toSorted((a, b) => a.name.localeCompare(b.name)))
    api.listAlbums().then(show, (error: Error) => setFailure(error.message))
  }, [api])
  return { albums, failure }
}
