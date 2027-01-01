import type { MouseEventHandler } from 'react'
import type { PageApi } from '../../../page-api'
import type { NamedAlbum } from '../../../../shared/wire/models/album-summary'
import type { Comparison } from '../../hooks/side-by-side/comparison'
import { useCompareView } from '../../hooks/side-by-side/use-compare-view'
import type { CullSession } from '../../session/cull-session'
import { ShortcutsPane } from '../../../../shared/keyboard'
import { CompareToolbar } from './compare-toolbar'
import { PhotoTile } from './photo-tile'

const NO_ALBUMS: readonly NamedAlbum[] = []

interface CompareViewProps {
  api: PageApi
  session: CullSession
  comparison: Comparison
  onClose: () => void
  onPhotoMenu?: MouseEventHandler
}

/** Needs a key per comparison, so that each opens with its own downloads, zoom and focus. */
export function CompareView(props: CompareViewProps) {
  const { session, comparison } = props
  const { list, shown, loader, actions, pane, handleClick } = useCompareView(props)
  const { otherAlbums, state } = session
  return (
    <section className="compare">
      <CompareToolbar {...{ session, comparison, actions, pane }} focusedId={list.focusedId} />
      <ShortcutsPane {...pane} />
      <ul
        className="tiles"
        ref={list.listRef}
        onClick={handleClick}
        onContextMenu={props.onPhotoMenu}
      >
        {shown.map((photo) => (
          <PhotoTile
            key={photo.id}
            photo={photo}
            loader={loader}
            otherAlbums={otherAlbums && (otherAlbums[photo.id] ?? NO_ALBUMS)}
            isPicked={state.album.pickedIds.has(photo.id)}
            isCulled={false}
            isFocused={photo.id === list.focusedId}
            hasMarkButtons
          />
        ))}
      </ul>
    </section>
  )
}
