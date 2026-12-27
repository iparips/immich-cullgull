import { type PhotoViewPorts, usePhotoView } from '../../hooks/photo/use-photo-view'
import { ShortcutsPane } from '../shortcuts-pane'
import { PhotoTile } from '../side-by-side/photo-tile'
import { PhotoToolbar } from './photo-toolbar'

/** One photo filling the window. Needs a key per photo, so that each has its own download and zoom. */
export function PhotoView(props: PhotoViewPorts) {
  const { photo, session } = props
  const { areaRef, loader, actions, pane } = usePhotoView(props)
  const { state, otherAlbumNames } = session
  return (
    <section className="compare alone">
      <PhotoToolbar
        state={state}
        mark={state.album.getMark(photo.id)}
        actions={actions}
        pane={pane}
      />
      <ShortcutsPane {...pane} />
      <ul className="tiles" ref={areaRef}>
        <PhotoTile
          photo={photo}
          loader={loader}
          otherNames={otherAlbumNames && (otherAlbumNames[photo.id] ?? [])}
          isPicked={state.album.pickedIds.has(photo.id)}
          isCulled={state.album.culledIds.has(photo.id)}
          isToArchive={state.album.toArchiveIds.has(photo.id)}
          isFocused={false}
          hasMarkButtons={false}
        />
      </ul>
    </section>
  )
}
