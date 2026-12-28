import { useState } from 'react'
import type { PageApi } from '../../page-api'
import { AlbumAddress } from '../address/album-address'
import { usePageAddress } from '../hooks/address/use-page-address'
import type { ChosenAlbum } from '../hooks/albums/chosen-album'
import { AlbumPicker } from './album-picker'
import { AlbumView } from './album-view'

export function App({ api }: { api: PageApi }) {
  const navigation = usePageAddress()
  const [chosen, setChosen] = useState<ChosenAlbum | null>(null)
  const { address, notice, push } = navigation
  if (address === null) {
    const openAlbum = (album: ChosenAlbum) => {
      setChosen(album)
      push(AlbumAddress.build(album.id))
    }
    return <AlbumPicker api={api} notice={notice} onChoose={openAlbum} />
  }
  return (
    <AlbumView
      // Moving inside an album keeps its session, so nothing is read again.
      key={address.albumId}
      api={api}
      navigation={{ ...navigation, address }}
      knownName={chosen?.id === address.albumId ? chosen.name : null}
    />
  )
}
