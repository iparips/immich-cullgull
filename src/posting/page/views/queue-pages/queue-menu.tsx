import type { ReactNode } from 'react'
import { PhotoMenu } from '../../../../shared/photo-grid'
import type { GroupView } from '../../../wire/models/posts-view'
import { GroupContents } from '../../group-contents'
import type { QueueActions } from '../../hooks/queueing/use-queue'
import type { QueueOrder } from '../../hooks/queueing/use-queue-order'
import { PageAccess } from '../../hooks/sending/page-access'
import type { PageAccount, Publishing } from '../../hooks/sending/use-publishing'

interface QueueMenuProps {
  group: GroupView
  account: PageAccount | null
  queue: QueueActions
  order: QueueOrder
  publishing: Publishing
  hasProblem: boolean
  target: { x: number; y: number }
  onClose: () => void
}

/** What can be done with a queued group. */
export function QueueMenu(props: QueueMenuProps): ReactNode {
  const { group, account, queue, order, publishing, hasProblem, target, onClose } = props
  const { postId, delivery } = group
  const isOff = publishing.isSending || !PageAccess.isGranted(account)
  const closeAnd = (actFn: () => void) => () => {
    onClose()
    actFn()
  }
  return (
    <PhotoMenu heading={GroupContents.getTitle(group)} {...{ target, onClose }}>
      <div className="queue-menu">
        <button onClick={closeAnd(() => order.move(postId, 0))}>Move to the front</button>
        <button onClick={closeAnd(() => order.move(postId, order.postIds.length))}>
          Move to the end
        </button>
        {delivery?.state === 'unknown' ? (
          <button disabled={publishing.isSending} onClick={closeAnd(publishing.checkAgain)}>
            Check again
          </button>
        ) : (
          <button disabled={isOff || hasProblem} onClick={closeAnd(publishing.askToConfirm)}>
            Publish now
          </button>
        )}
        <button disabled={queue.isChanging} onClick={closeAnd(() => queue.takeOut(postId))}>
          Take out of the Queue
        </button>
      </div>
    </PhotoMenu>
  )
}
