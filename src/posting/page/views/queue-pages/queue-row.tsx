import { type MouseEvent, type ReactNode, useState } from 'react'
import { PostChecker } from '../../../rules'
import type { GroupView } from '../../../wire/models/posts-view'
import { GroupContents } from '../../group-contents'
import type { QueueOrder } from '../../hooks/queueing/use-queue-order'
import { usePublishing } from '../../hooks/sending/use-publishing'
import { DragHandle } from '../drag-handle'
import { DeliveryLine } from '../sending/delivery-line'
import { PublishDialog } from '../sending/publish-dialog'
import { QueueMenu } from './queue-menu'
import type { QueuePageProps } from './queue-page'

interface QueueRowProps extends QueuePageProps {
  group: GroupView
  /** An ISO time. Null while there are no dates. */
  date: string | null
  order: QueueOrder
}

/** A queued group: when it goes out, what would stop it, and what can be done with it. */
export function QueueRow(props: QueueRowProps): ReactNode {
  const { posts, group, order, limits, account } = props
  const publishing = usePublishing(posts, group, limits)
  const [menuPlace, setMenuPlace] = useState<{ x: number; y: number } | null>(null)
  const { postId, delivery } = group
  const title = GroupContents.getTitle(group)
  const isSending = delivery?.state === 'publishing'
  const problem = findProblem(props)
  const openMenu = ({ currentTarget }: MouseEvent) => {
    const { left, bottom } = currentTarget.getBoundingClientRect()
    setMenuPlace({ x: left, y: bottom })
  }
  return (
    <li data-post-id={postId} data-dragged={order.draggedId === String(postId)}>
      {!isSending && (
        <DragHandle
          label={`Move ${title}`}
          isDisabled={false}
          onGrab={() => order.startDrag(String(postId))}
          onStep={(step) => order.move(postId, order.postIds.indexOf(postId) + step)}
        />
      )}
      <div className="queued-name">
        <a href={`#/groups/${postId}`}>{title}</a>
        {problem !== null && <span data-warns="true">{problem}</span>}
        {publishing.refusal !== null && <span role="alert">{publishing.refusal}</span>}
      </div>
      <span className="quiet">{describeWhen(props)}</span>
      {!isSending && (
        <button className="more" aria-label={`Change ${title}`} onClick={openMenu}>
          ⋯
        </button>
      )}
      {menuPlace && (
        <QueueMenu
          {...{ group, account, order, publishing }}
          queue={props.queue}
          hasProblem={problem !== null}
          target={menuPlace}
          onClose={() => setMenuPlace(null)}
        />
      )}
      {publishing.isConfirming && account && (
        <PublishDialog {...{ group, account, limits, publishing }} />
      )}
    </li>
  )
}

/** Its progress while it is being sent, or else its date. */
function describeWhen({ group, date, times }: QueueRowProps): string | null {
  const { delivery } = group
  if (delivery?.state === 'publishing') return DeliveryLine.describeShortly(delivery)
  return date && times.writeMoment(date)
}

/** The first that would stop it. Null while it is being sent. */
function findProblem({ group, limits }: QueueRowProps): string | null {
  const { delivery } = group
  if (delivery?.state === 'publishing') return null
  if (delivery?.state === 'unknown') return ['Unknown.', delivery.reason].filter(Boolean).join(' ')
  return new PostChecker(limits).findProblems(group)[0] ?? null
}
