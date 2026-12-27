import { useState } from 'react'
import type { PageApi } from '../../page-api'
import { AlbumPicker, type ChosenAlbum } from './album-picker'
import { AlbumView } from './album-view'

export function App({ api }: { api: PageApi }) {
  const [album, setAlbum] = useState<ChosenAlbum | null>(null)
  return album ? (
    <AlbumView api={api} album={album} />
  ) : (
    <AlbumPicker api={api} onChoose={setAlbum} />
  )
}
