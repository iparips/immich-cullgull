import { type PhotoSelection, usePhotoSelection } from '../../../shared/photo-grid'
import type { GroupView } from '../../wire/models/posts-view'
import { type Reordering, useReordering } from './reordering/use-reordering'
import type { Posts } from './use-posts'

const NONE_SELECTED = { startSelectedIds: [] }

export interface GroupPhotosState {
  reordering: Reordering
  selection: PhotoSelection
}

/** The order and the selection of a group's photos, of which one is changed at a time. */
export function useGroupPhotos(posts: Posts, { postId, photos }: GroupView): GroupPhotosState {
  const reordering = useReordering(photos, (ids) => posts.saveOrder(postId, ids))
  const selection = usePhotoSelection(
    photos.map(({ assetId }) => assetId),
    NONE_SELECTED,
  )
  const start = () => {
    selection.clear()
    reordering.start()
  }
  return { reordering: { ...reordering, start }, selection }
}
