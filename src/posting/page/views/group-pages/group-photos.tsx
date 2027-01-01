import type { ReactNode } from 'react'
import type { PostsApi } from '../../../page-api'
import type { ServerLimits } from '../../../pixelfed/models/server-limits'
import { PostChecker } from '../../../rules'
import type { GroupView } from '../../../wire/models/posts-view'
import { useReordering } from '../../hooks/reordering/use-reordering'
import type { Posts } from '../../hooks/use-posts'
import { PhotoCard } from './photo-card'
import { PhotoHandle } from './photo-handle'
import { ReorderButton } from './reorder-button'

interface GroupPhotosProps {
  api: PostsApi
  posts: Posts
  group: GroupView
  limits: ServerLimits
}

/** The photos in the order they go, which the user can change. */
export function GroupPhotos({ api, posts, group, limits }: GroupPhotosProps): ReactNode {
  const reordering = useReordering(group.photos, (ids) => posts.saveOrder(group.postId, ids))
  const { photos, isReordering, isSaving, failure, draggedId, startDrag, move } = reordering
  const sentPhotos = new PostChecker(limits).listSentPhotos({ ...group, photos })
  return (
    <>
      {photos.length > 1 && <ReorderButton reordering={reordering} isDisabled={posts.isReading} />}
      {failure !== null && <p role="alert">{`The order was not saved. ${failure}`}</p>}
      <ol className="photos" data-reordering={isReordering}>
        {photos.map((photo, index) => (
          <PhotoCard
            key={photo.assetId}
            api={api}
            posts={posts}
            postId={group.postId}
            photo={photo}
            position={index + 1}
            savedPosition={group.photos.indexOf(photo) + 1}
            limits={limits}
            isSent={sentPhotos.includes(photo)}
            isDragged={photo.assetId === draggedId}
            handle={
              isReordering && (
                <PhotoHandle
                  position={index + 1}
                  isDisabled={isSaving}
                  onGrab={() => startDrag(photo.assetId)}
                  onStep={(step) => move(photo.assetId, index + step)}
                />
              )
            }
          />
        ))}
      </ol>
    </>
  )
}
