import type { PageApi } from '../../page-api'
import type { AlbumSummary } from '../../wire/models/album-summary'
import { TIMELINE_ID } from '../../wire/models/timeline'
import { type AlbumOrder, AlbumSorter } from '../hooks/albums/album-sorter'
import { useAlbumList } from '../hooks/albums/use-album-list'

export type ChosenAlbum = Pick<AlbumSummary, 'id' | 'name'>

interface AlbumPickerProps {
  api: PageApi
  onChoose: (album: ChosenAlbum) => void
}

const TIMELINE: ChosenAlbum = { id: TIMELINE_ID, name: 'All photos in the timeline' }

export function AlbumPicker({ api, onChoose }: AlbumPickerProps) {
  const list = useAlbumList(api)
  const { listed, failure } = list
  return (
    <main className="picker">
      <h1>Immich Keepers</h1>
      <button onClick={() => onChoose(TIMELINE)}>{TIMELINE.name}</button>
      <div className="picker-controls">
        <input
          type="search"
          aria-label="Filter albums by name"
          placeholder="Filter by name"
          value={list.nameText}
          onChange={(event) => list.setNameText(event.target.value)}
        />
        <select
          aria-label="Sort albums"
          value={list.order}
          onChange={(event) => list.setOrder(event.target.value as AlbumOrder)}
        >
          {AlbumSorter.choices.map(({ order, label }) => (
            <option key={order} value={order}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {failure && <p role="alert">The albums could not be read. {failure}</p>}
      {!listed && !failure && <p>Reading albums</p>}
      {listed?.length === 0 && <p>No albums to show</p>}
      <ul>
        {listed?.map((album) => (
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
