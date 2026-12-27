import type { PageApi } from '../../../page-api'
import type { Comparison } from '../../hooks/side-by-side/comparison'
import { useCompareView } from '../../hooks/side-by-side/use-compare-view'
import type { CullSession } from '../../session/cull-session'
import { ShortcutsPane } from '../shortcuts-pane'
import { CompareToolbar } from './compare-toolbar'
import { PhotoTile } from './photo-tile'

const NO_NAMES: string[] = []

interface CompareViewProps {
  api: PageApi
  session: CullSession
  comparison: Comparison
  onClose: () => void
}

/** Needs a key per comparison, so that each opens with its own downloads, zoom and focus. */
export function CompareView(props: CompareViewProps) {
  const { session, comparison } = props
  const { list, shown, loader, actions, pane, handleClick } = useCompareView(props)
  const { otherAlbumNames, state } = session
  return (
    <section className="compare">
      <CompareToolbar
        comparison={comparison}
        focusedId={list.focusedId}
        actions={actions}
        pane={pane}
      />
      <ShortcutsPane {...pane} />
      <ul className="tiles" ref={list.listRef} onClick={handleClick}>
        {shown.map((photo) => (
          <PhotoTile
            key={photo.id}
            photo={photo}
            loader={loader}
            otherNames={otherAlbumNames && (otherAlbumNames[photo.id] ?? NO_NAMES)}
            isPicked={state.album.pickedIds.has(photo.id)}
            isCulled={false}
            isToArchive={state.album.toArchiveIds.has(photo.id)}
            isFocused={photo.id === list.focusedId}
          />
        ))}
      </ul>
    </section>
  )
}
