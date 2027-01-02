import type { ReactNode } from 'react'
import type { GroupView, PostsView } from '../../../wire/models/posts-view'
import { QueueText } from '../../hooks/queueing/queue-text'
import type { QueueActions } from '../../hooks/queueing/use-queue'
import { PageAccess } from '../../hooks/sending/page-access'
import type { PageAccount, Publishing } from '../../hooks/sending/use-publishing'
import { QueuePlaces } from '../../queue-places'
import type { ZonedTimes } from '../../zoned-times'
import { ApproveRow } from './approve-row'
import { DeliveryLine } from './delivery-line'

interface PublishRowProps {
  group: GroupView
  view: PostsView
  /** Null until it is read, and when none was ever connected. */
  account: PageAccount | null
  publishing: Publishing
  queue: QueueActions
  hasProblem: boolean
  isReordering: boolean
  times: ZonedTimes
}

/** How far the group has come, and the buttons for its next step. */
export function PublishRow(props: PublishRowProps): ReactNode {
  const { group, view, publishing, queue, isReordering, times } = props
  const line = describeOutcome(props)
  const refusal = publishing.refusal ?? queue.refusal
  return (
    <div className="publish">
      {line !== null && <p data-warns="true">{line}</p>}
      <RemovalNote {...{ group, view, times }} />
      {refusal !== null && <p role="alert">{refusal}</p>}
      <ApproveRow {...{ group, view, queue, times }} approveFn={buildApproval(props)}>
        <StepButton {...props} />
        {isReordering && <span className="quiet">Save the order first.</span>}
        {group.delivery?.state === 'publishing' && (
          <span role="status">{DeliveryLine.describe(group.delivery, times)}</span>
        )}
      </ApproveRow>
    </div>
  )
}

/** Null while the group cannot be approved. Lost access does not matter until it goes out. */
function buildApproval(props: PublishRowProps): (() => void) | null {
  const { group, account, publishing, queue } = props
  const isBusy = publishing.isSending || queue.isChanging
  if (account === null || isBusy || !isReady(props)) return null
  return () => queue.approve(group, publishing.buildRequest(account))
}

function isReady({ hasProblem, isReordering }: PublishRowProps): boolean {
  return !hasProblem && !isReordering
}

function StepButton(props: PublishRowProps): ReactNode {
  const { group, account, publishing } = props
  const state = group.delivery?.state
  if (state === 'unknown') return <CheckButton publishing={publishing} />
  const canPublish = state !== 'publishing' && isReady(props) && PageAccess.isGranted(account)
  return <PublishButton publishing={publishing} isDisabled={!canPublish} />
}

/** Null while it is being published, and for a queued group that will be sent again by itself. */
function describeOutcome({ group, view, times }: PublishRowProps): string | null {
  const { postId, delivery } = group
  if (delivery === null || delivery.state === 'publishing') return null
  const isRetried = delivery.fault === 'server' || delivery.fault === 'absent'
  const waits = isRetried && new QueuePlaces(view).isQueued(postId)
  return waits ? null : DeliveryLine.describe(delivery, times)
}

/** Why the group left the Queue by itself. */
function RemovalNote({
  group,
  view,
  times,
}: Pick<PublishRowProps, 'group' | 'view' | 'times'>): ReactNode {
  const removal = new QueuePlaces(view).findRemoval(group.postId)
  if (removal === null) return null
  return (
    <p className="notice" data-warns="true">
      {`${QueueText.describeRemoval(removal, 'It', times)} Approve it again when it is right.`}
    </p>
  )
}

function CheckButton({ publishing }: Pick<PublishRowProps, 'publishing'>): ReactNode {
  const { isSending, checkAgain } = publishing
  return (
    <button className="main" disabled={isSending} onClick={checkAgain}>
      {isSending ? 'Checking' : 'Check again'}
    </button>
  )
}

interface PublishButtonProps {
  publishing: Publishing
  isDisabled: boolean
}

function PublishButton({ publishing, isDisabled }: PublishButtonProps): ReactNode {
  const { isSending, askToConfirm } = publishing
  return (
    <button className="main" disabled={isDisabled || isSending} onClick={askToConfirm}>
      {isSending ? 'Starting' : 'Publish now'}
    </button>
  )
}
