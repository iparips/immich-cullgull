import { useMemo, useState } from 'react'
import { RestSelection } from '../../../culling'
import type { CullSession } from '../../session/cull-session'
import { DeleteBlocker } from '../../session/delete-blocker'
import { usePhotoList } from '../use-photo-list'
import { useShortcuts } from '../use-shortcuts'

const NOTHING_LEFT_OUT: ReadonlySet<string> = new Set()

/** What the review of the album's unpicked photos shows, and does with keys and clicks. */
export function useReviewView(session: CullSession, onClose: () => void) {
  const [leftOutIds, setLeftOutIds] = useState(NOTHING_LEFT_OUT)
  const selection = new RestSelection(session.state.album.getUnpickedIds(), leftOutIds)
  const filter = useOtherAlbumFilter(session)
  const list = usePhotoList(filter.shownIds, null)
  const toggle = (photoId: string) => setLeftOutIds(selection.toggle(photoId).leftOutIds)
  const { focusedId, arrowShortcuts } = list
  useShortcuts({
    ...arrowShortcuts,
    ...(focusedId === null ? {} : { ' ': () => toggle(focusedId) }),
    Escape: onClose,
  })
  const handleClick = list.buildClickHandler(toggle)
  return { list, leftOutIds, filter, handleClick, ...describeDelete(session, selection) }
}

/** The unpicked photos, or only those of them in other albums. */
function useOtherAlbumFilter({ state, otherAlbumNames }: CullSession) {
  const [isOnlyInOthers, setIsOnlyInOthers] = useState(false)
  const shownIds = useMemo(() => {
    const isInOthers = (id: string) => otherAlbumNames !== null && id in otherAlbumNames
    return state.album.getUnpickedIds().filter((id) => !isOnlyInOthers || isInOthers(id))
  }, [state.album, otherAlbumNames, isOnlyInOthers])
  return { isOnlyInOthers, shownIds, toggle: () => setIsOnlyInOthers(!isOnlyInOthers) }
}

function describeDelete(session: CullSession, selection: RestSelection) {
  const selectedIds = selection.getSelectedIds()
  return {
    selectedIds,
    inOthersCount: selection.getSelectedIdsInOtherAlbums(session.otherAlbumNames ?? {}).length,
    blocker: DeleteBlocker.findReason(session, {
      photoCount: selectedIds.length,
      keeperCount: session.state.album.pickedIds.size,
    }),
  }
}
