import type { ReactNode } from 'react'
import type { ServerLimits } from '../../../pixelfed/models/server-limits'
import type { PostsView } from '../../../wire/models/posts-view'
import { QueueText } from '../../hooks/queueing/queue-text'
import type { QueueActions } from '../../hooks/queueing/use-queue'
import type { PageAccount } from '../../hooks/sending/use-publishing'
import type { Posts } from '../../hooks/use-posts'
import type { ZonedTimes } from '../../zoned-times'
import { QueueHeading } from './queue-heading'
import { QueueList } from './queue-list'
import { RemovalList } from './removal-list'
import { TurnNote } from './turn-note'

export interface QueuePageProps {
  posts: Posts
  view: PostsView
  limits: ServerLimits
  /** Null until it is read. */
  account: PageAccount | null
  queue: QueueActions
  times: ZonedTimes
}

/** The approved groups in the order they go out, and what the Queue waits for. */
export function QueuePage(props: QueuePageProps): ReactNode {
  const { view, account, queue, times } = props
  const pause = QueueText.describePause(view.queue, account)
  const expiry = QueueText.describeExpiry(view.queue, account, times)
  const isEmpty = view.queue.postIds.length === 0
  return (
    <div className="queue">
      <QueueHeading view={view.queue} queue={queue} />
      {queue.refusal !== null && <p role="alert">{queue.refusal}</p>}
      {pause !== null && (
        <p className="notice" data-warns="true">
          {pause}
        </p>
      )}
      <p className={isEmpty ? undefined : 'quiet'}>{QueueText.describeCount(view.queue, times)}</p>
      {expiry !== null && (
        <p className="notice" data-warns="true">
          {expiry}
        </p>
      )}
      {view.queue.turn && <TurnNote turn={view.queue.turn} times={times} />}
      <RemovalList {...{ view, queue, times }} />
      <QueueList {...props} />
    </div>
  )
}
