import { useEffect, useMemo, useState } from 'react'
import type { PageApi } from '../../../../page-api'
import type { AddableAlbums } from '../../../../wire/models/album-adds/addable-albums'
import { AlbumMenuList } from './album-menu-list'

export type AlbumAccess = 'reading' | 'locked' | 'free'

/** The list is narrowed by nameText. It is null while being read, or when it cannot be. */
export function useAlbumMenuList(api: PageApi, fullIds: ReadonlySet<string>) {
  const [addable, setAddable] = useState<AddableAlbums | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const [nameText, setNameText] = useState('')

  useEffect(() => {
    api.listAddableAlbums().then(setAddable, (error: Error) => setFailure(error.message))
  }, [api])

  const whole = useMemo(() => addable && AlbumMenuList.build(addable, fullIds), [addable, fullIds])
  const list = useMemo(() => whole && whole.filterByName(nameText), [whole, nameText])
  // Whoever may add to an album may take photos out of it too. After a failure, Immich decides.
  const getAccess = (albumId: string): AlbumAccess => {
    if (!addable) return failure === null ? 'reading' : 'free'
    return addable.albums.some(({ id }) => id === albumId) ? 'free' : 'locked'
  }
  return { list, failure, nameText, setNameText, getAccess }
}
