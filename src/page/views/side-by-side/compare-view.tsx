import type { PhotoGroup } from '../../../culling'
import type { PageApi } from '../../../page-api'
import { useCompareView } from '../../hooks/side-by-side/use-compare-view'
import type { CullSession } from '../../session/cull-session'
import { CompareToolbar } from './compare-toolbar'
import { PhotoTile } from './photo-tile'

const NO_NAMES: string[] = []

interface CompareViewProps {
  api: PageApi
  session: CullSession
  group: PhotoGroup
  onClose: () => void
}

/** Needs a key per group, so that each opens with its own downloads, zoom and focus. */
export function CompareView(props: CompareViewProps) {
  const { session, group } = props
  const { list, shown, loader, actions, handleClick } = useCompareView(props)
  const { otherAlbumNames, state } = session
  return (
    <section className="compare">
      <CompareToolbar group={group} focusedId={list.focusedId} actions={actions} />
      <ul className="tiles" ref={list.listRef} onClick={handleClick}>
        {shown.map((photo) => (
          <PhotoTile
            key={photo.id}
            photo={photo}
            loader={loader}
            otherNames={otherAlbumNames && (otherAlbumNames[photo.id] ?? NO_NAMES)}
            isPicked={state.album.pickedIds.has(photo.id)}
            isCulled={false}
            isFocused={photo.id === list.focusedId}
          />
        ))}
      </ul>
    </section>
  )
}
