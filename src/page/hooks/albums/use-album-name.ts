import { useEffect, useState } from 'react'
import type { PageApi } from '../../../page-api'
import type { AlbumNavigation } from '../address/use-page-address'
import { TIMELINE } from './chosen-album'

/**
 * Null until it is known. Reads the list of albums only without a known name, and leaves the album
 * when it is gone from that list.
 */
export function useAlbumName(
  api: PageApi,
  navigation: AlbumNavigation,
  knownName: string | null,
): string | null {
  const [listedName, setListedName] = useState<string | null>(null)
  const { albumId } = navigation.address
  const name = knownName ?? (albumId === TIMELINE.id ? TIMELINE.name : listedName)

  useEffect(() => {
    if (name !== null) return
    const closing = new AbortController()
    void findListedName(api, albumId).then((found) => {
      if (closing.signal.aborted) return
      if (found === null) navigation.replace(null, 'That album is no longer in Immich.')
      else setListedName(found ?? null)
    })
    return () => closing.abort()
  }, [api, albumId])

  return name
}

/** Null when the album is not in the list, and undefined when the list cannot be read. */
async function findListedName(api: PageApi, albumId: string): Promise<string | null | undefined> {
  const albums = await api.listAlbums().catch(() => undefined)
  return albums && (albums.find(({ id }) => id === albumId)?.name ?? null)
}
