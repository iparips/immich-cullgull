import type { ReactNode } from 'react'
import type { PostsView } from '../../../wire/models/posts-view'
import { QueueText } from '../../hooks/queueing/queue-text'
import type { QueueActions } from '../../hooks/queueing/use-queue'
import { QueuePlaces } from '../../queue-places'
import type { ZonedTimes } from '../../zoned-times'

interface RemovalListProps {
  view: PostsView
  queue: QueueActions
  times: ZonedTimes
}

/** Why each group left that no other page shows, since it is not in the album. */
export function RemovalList({ view, queue, times }: RemovalListProps): ReactNode {
  return new QueuePlaces(view).listRemovalsOutsideAlbum().map((removal) => (
    <div key={removal.postId} className="notice removal">
      <p>{QueueText.describeRemoval(removal, removal.name, times)}</p>
      <button disabled={queue.isChanging} onClick={() => queue.dismiss(removal.postId)}>
        Dismiss
      </button>
    </div>
  ))
}
