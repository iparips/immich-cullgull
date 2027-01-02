import { type PhotoSelection, usePhotoSelection } from '../../../shared/photo-grid'
import type { GroupView } from '../../wire/models/posts-view'
import { GroupContents } from '../group-contents'
import { type Reordering, useReordering } from './reordering/use-reordering'
import type { Posts } from './use-posts'

const NONE_SELECTED = { startSelectedIds: [] }

export interface GroupPhotosState {
  reordering: Reordering
  selection: PhotoSelection
}

/**
 * The order and the selection of a group's photos, of which one is changed at a time. Selects
 * nothing of a locked group.
 */
export function useGroupPhotos(posts: Posts, group: GroupView): GroupPhotosState {
  const { postId, photos } = group
  const reordering = useReordering(photos, (ids) => posts.saveOrder(postId, ids))
  const selectable = GroupContents.isLocked(group) ? [] : photos
  const selection = usePhotoSelection(
    selectable.map(({ assetId }) => assetId),
    NONE_SELECTED,
  )
  const start = () => {
    selection.clear()
    reordering.start()
  }
  return { reordering: { ...reordering, start }, selection }
}
