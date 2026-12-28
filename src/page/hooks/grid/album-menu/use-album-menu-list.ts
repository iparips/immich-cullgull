import { useEffect, useMemo, useState } from 'react'
import type { PageApi } from '../../../../page-api'
import type { AddableAlbums } from '../../../../wire/models/album-adds/addable-albums'
import { AlbumMenuList } from './album-menu-list'

/** The list is narrowed by nameText. It is null while being read, or when it cannot be. */
export function useAlbumMenuList(api: PageApi, openAlbumId: string) {
  const [addable, setAddable] = useState<AddableAlbums | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const [nameText, setNameText] = useState('')

  useEffect(() => {
    api.listAddableAlbums().then(setAddable, (error: Error) => setFailure(error.message))
  }, [api])

  const whole = useMemo(
    () => addable && AlbumMenuList.build(addable, openAlbumId),
    [addable, openAlbumId],
  )
  const list = useMemo(() => whole && whole.filterByName(nameText), [whole, nameText])
  return { list, failure, nameText, setNameText }
}
