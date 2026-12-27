import { useState } from 'react'
import type { PageApi } from '../../page-api'
import type { AlbumSummary } from '../../wire/models/album-summary'
import { AlbumPicker } from './album-picker'
import { AlbumView } from './album-view'

export function App({ api }: { api: PageApi }) {
  const [album, setAlbum] = useState<AlbumSummary | null>(null)
  return album ? (
    <AlbumView api={api} album={album} />
  ) : (
    <AlbumPicker api={api} onChoose={setAlbum} />
  )
}
