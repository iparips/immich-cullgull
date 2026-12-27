import type { PageApi } from '../../page-api'
import type { AlbumSummary } from '../../wire/models/album-summary'
import { useAlbums } from '../hooks/use-albums'

interface AlbumPickerProps {
  api: PageApi
  onChoose: (album: AlbumSummary) => void
}

export function AlbumPicker({ api, onChoose }: AlbumPickerProps) {
  const { albums, failure } = useAlbums(api)
  return (
    <main className="picker">
      <h1>Immich Keepers</h1>
      {failure && <p role="alert">The albums could not be read. {failure}</p>}
      {!albums && !failure && <p>Reading albums</p>}
      <ul>
        {albums?.map((album) => (
          <li key={album.id}>
            <button onClick={() => onChoose(album)}>
              <span>{album.name}</span>
              <span className="count">{album.photoCount}</span>
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}
