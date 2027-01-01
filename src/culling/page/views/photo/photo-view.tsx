import type { MouseEventHandler } from 'react'
import { type PhotoViewPorts, usePhotoView } from '../../hooks/photo/use-photo-view'
import { ShortcutsPane } from '../../../../shared/keyboard'
import { PhotoTile } from '../side-by-side/photo-tile'
import { PhotoToolbar } from './photo-toolbar'

interface PhotoViewProps extends PhotoViewPorts {
  onPhotoMenu?: MouseEventHandler
}

/** One photo filling the window. Needs a key per photo, so that each has its own download and zoom. */
export function PhotoView(props: PhotoViewProps) {
  const { photo, session } = props
  const { areaRef, loader, actions, pane } = usePhotoView(props)
  const { state, otherAlbums } = session
  return (
    <section className="compare alone">
      <PhotoToolbar {...{ session, photo, actions, pane }} />
      <ShortcutsPane {...pane} />
      <ul className="tiles" ref={areaRef} onContextMenu={props.onPhotoMenu}>
        <PhotoTile
          photo={photo}
          loader={loader}
          otherAlbums={otherAlbums && (otherAlbums[photo.id] ?? [])}
          isPicked={state.album.pickedIds.has(photo.id)}
          isCulled={state.album.culledIds.has(photo.id)}
          isFocused={false}
          hasMarkButtons={false}
        />
      </ul>
    </section>
  )
}
