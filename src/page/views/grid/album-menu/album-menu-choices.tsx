import type { AddableAlbum } from '../../../../wire/models/album-adds/addable-albums'
import type { useAlbumMenuList } from '../../../hooks/grid/album-menu/use-album-menu-list'

interface AlbumMenuChoicesProps {
  menuList: ReturnType<typeof useAlbumMenuList>
  onChoose: (album: AddableAlbum) => void
}

/** The albums the photos can go into, narrowed by name. */
export function AlbumMenuChoices({ menuList, onChoose }: AlbumMenuChoicesProps) {
  const { list, failure, nameText, setNameText } = menuList
  const drawAlbum = (album: AddableAlbum) => (
    <li key={album.id}>
      <button title={album.name} onClick={() => onChoose(album)}>
        {album.name}
      </button>
    </li>
  )
  return (
    <>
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
        {list?.top && <ul className="top-album">{drawAlbum(list.top)}</ul>}
        <ul>{list?.others.map(drawAlbum)}</ul>
      </div>
    </>
  )
}
