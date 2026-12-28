import type { AddableAlbum } from '../../../../wire/models/album-adds/addable-albums'
import type { useAlbumMenuList } from '../../../hooks/grid/album-menu/use-album-menu-list'

interface AlbumMenuChoicesProps {
  menuList: ReturnType<typeof useAlbumMenuList>
  /** Whether a change to the album is under way, when a press on it is ignored. */
  isChanging: (albumId: string) => boolean
  onChoose: (album: AddableAlbum) => void
  onNewAlbum: () => void
}

/** The albums the photos can go into, narrowed by name, and the way to a new one. */
export function AlbumMenuChoices(props: AlbumMenuChoicesProps) {
  const { menuList, isChanging, onChoose, onNewAlbum } = props
  const { list, failure, nameText, setNameText } = menuList
  const drawAlbum = (album: AddableAlbum) => (
    <li key={album.id}>
      <button
        title={album.name}
        aria-disabled={isChanging(album.id)}
        onClick={() => {
          if (!isChanging(album.id)) onChoose(album)
        }}
      >
        {album.name}
      </button>
    </li>
  )
  return (
    <>
      <h3>Add to an album</h3>
      <input
        // Not a search field, where Chrome would clear the text on the first Escape.
        type="text"
        aria-label="Find an album"
        placeholder="Find an album"
        value={nameText}
        onChange={(event) => setNameText(event.target.value)}
      />
      <div className="album-menu-list">
        {failure && <p role="alert">The albums could not be read. {failure}</p>}
        {!list && !failure && <p>Reading albums</p>}
        {list?.isEmpty() && <p>No albums to show</p>}
        {list && list.top.length > 0 && <ul className="top-albums">{list.top.map(drawAlbum)}</ul>}
        <ul>{list?.others.map(drawAlbum)}</ul>
      </div>
      <button onClick={onNewAlbum}>New album</button>
    </>
  )
}
