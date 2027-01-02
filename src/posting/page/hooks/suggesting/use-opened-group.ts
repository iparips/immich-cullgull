import { useEffect } from 'react'
import type { GroupView } from '../../../wire/models/posts-view'
import { GroupContents } from '../../group-contents'
import type { Posts } from '../use-posts'

/** Tells the server that the group is open, again when its photos or their order change. */
export function useOpenedGroup(posts: Posts, group: GroupView): void {
  const { openGroup } = posts
  const { postId, photos } = group
  const isLocked = GroupContents.isLocked(group)
  const photoIds = photos.map(({ assetId }) => assetId).join()
  useEffect(() => {
    if (!isLocked) openGroup(postId)
  }, [openGroup, postId, photoIds, isLocked])
}
