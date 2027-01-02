import type { ReactNode } from 'react'
import type { GroupView, PostsView } from '../../../wire/models/posts-view'
import { QueueText } from '../../hooks/queueing/queue-text'
import type { QueueActions } from '../../hooks/queueing/use-queue'
import { QueuePlaces } from '../../queue-places'
import type { ZonedTimes } from '../../zoned-times'

interface ApproveRowProps {
  group: GroupView
  view: PostsView
  queue: QueueActions
  times: ZonedTimes
  /** Null while the group cannot be approved. */
  approveFn: (() => void) | null
  /** The button for the group's own next step, and what it says. */
  children: ReactNode
}

/** Puts the group in the Queue or takes it out, and says when it goes out. */
export function ApproveRow(props: ApproveRowProps): ReactNode {
  const { group, view, queue, times, approveFn, children } = props
  const { postId, delivery } = group
  const places = new QueuePlaces(view)
  const isQueued = places.isQueued(postId)
  const state = delivery?.state
  if (state === 'publishing' || (state === 'unknown' && !isQueued)) return <div>{children}</div>
  if (isQueued) {
    return (
      <div>
        <button disabled={queue.isChanging} onClick={() => queue.takeOut(postId)}>
          Take out of the Queue
        </button>
        {children}
        <span className="quiet">{QueueText.describePlace(places.findDate(postId), times)}</span>
      </div>
    )
  }
  return (
    <div>
      <button className="main" disabled={approveFn === null} onClick={approveFn ?? undefined}>
        Approve for publication
      </button>
      {children}
      <span className="quiet">{QueueText.describeJoining(view.queue, times)}</span>
      {!QueueText.hasTimes(view.queue) && <a href="#/settings">Choose posting times</a>}
    </div>
  )
}
