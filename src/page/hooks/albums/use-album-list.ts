import { useMemo, useState } from 'react'
import type { PageApi } from '../../../page-api'
import { type AlbumOrder, AlbumSorter } from './album-sorter'
import { useAlbums } from './use-albums'

/** The albums whose name holds the text typed, in the order chosen. */
export function useAlbumList(api: PageApi) {
  const { albums, failure } = useAlbums(api)
  const [nameText, setNameText] = useState('')
  const [order, setOrder] = useState<AlbumOrder>('newest')
  const listed = useMemo(() => {
    const wanted = nameText.trim().toLowerCase()
    const named = albums?.filter(({ name }) => name.toLowerCase().includes(wanted))
    return named ? AlbumSorter.sort(named, order) : null
  }, [albums, nameText, order])
  return { listed, failure, nameText, setNameText, order, setOrder }
}
