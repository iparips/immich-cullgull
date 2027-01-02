import type { ReactNode } from 'react'
import { useQueueOrder } from '../../hooks/queueing/use-queue-order'
import { QueuePlaces } from '../../queue-places'
import type { QueuePageProps } from './queue-page'
import { QueueRow } from './queue-row'

/** A row for each queued group, which the user can move. Each place keeps its date. */
export function QueueList(props: QueuePageProps): ReactNode {
  const { view, queue } = props
  const order = useQueueOrder(view.queue.postIds, queue.arrange)
  const shownView = { ...view, queue: { ...view.queue, postIds: order.postIds } }
  const places = new QueuePlaces(shownView)
  return (
    <ol className="queued">
      {places.listQueued().map((group) => (
        <QueueRow
          key={group.postId}
          {...props}
          group={group}
          date={places.findDate(group.postId)}
          order={order}
        />
      ))}
    </ol>
  )
}
