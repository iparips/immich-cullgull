import type { ReactNode } from 'react'
import type { PostsApi } from '../../../page-api'
import type { ServerLimits } from '../../../pixelfed/models/server-limits'
import { PostChecker } from '../../../rules'
import type { GroupView } from '../../../wire/models/posts-view'
import type { GroupPhotosState } from '../../hooks/use-group-photos'
import type { Posts } from '../../hooks/use-posts'
import type { ZonedTimes } from '../../zoned-times'
import { DragHandle } from '../drag-handle'
import { PhotoCard } from './photo-card'
import { ReorderButton } from './reorder-button'

interface GroupPhotosProps extends GroupPhotosState {
  api: PostsApi
  posts: Posts
  group: GroupView
  limits: ServerLimits
  isLocked: boolean
  times: ZonedTimes
}

/** The photos in the order they go, which the user can change. */
export function GroupPhotos(props: GroupPhotosProps): ReactNode {
  const { api, posts, group, limits, reordering, selection, isLocked, times } = props
  const { photos, isReordering, isSaving, failure, draggedId, startDrag, move } = reordering
  const select = (assetId: string, isShifted: boolean) =>
    isShifted ? selection.selectTo(assetId) : selection.toggle(assetId)
  const sentPhotos = new PostChecker(limits).listSentPhotos({ ...group, photos })
  return (
    <>
      {photos.length > 1 && (
        <ReorderButton reordering={reordering} isDisabled={posts.isReading || isLocked} />
      )}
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
            isLocked={isLocked}
            times={times}
            isSent={sentPhotos.includes(photo)}
            isDragged={photo.assetId === draggedId}
            isSelected={selection.selectedIds.has(photo.assetId)}
            onSelect={
              isReordering || isLocked ? null : (isShifted) => select(photo.assetId, isShifted)
            }
            handle={
              isReordering && (
                <DragHandle
                  label={`Move photo ${index + 1}`}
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
