import type { ReactNode } from 'react'
import type { AccountState } from '../../../wire/models/connection-view'
import type { GroupView } from '../../../wire/models/posts-view'
import type { PageAccount, Publishing } from '../../hooks/sending/use-publishing'
import type { ZonedTimes } from '../../zoned-times'
import { DeliveryLine } from './delivery-line'

const STATES_WITH_ACCESS: readonly (AccountState | undefined)[] = ['connected', 'expiring']

interface PublishRowProps {
  group: GroupView
  /** Null until it is read. */
  account: PageAccount | null
  publishing: Publishing
  hasProblem: boolean
  isReordering: boolean
  times: ZonedTimes
}

/** How far the group has come, and the button for its next step. */
export function PublishRow(props: PublishRowProps): ReactNode {
  const { group, publishing, isReordering, times } = props
  const { refusal } = publishing
  const { delivery } = group
  const line = delivery && DeliveryLine.describe(delivery, times)
  const state = delivery?.state
  const isPublishing = state === 'publishing'
  return (
    <div className="publish">
      {!isPublishing && line !== null && <p data-warns="true">{line}</p>}
      {refusal !== null && <p role="alert">{refusal}</p>}
      <div>
        {state === 'unknown' ? (
          <CheckButton publishing={publishing} />
        ) : (
          <PublishButton publishing={publishing} isDisabled={isPublishing || !isReady(props)} />
        )}
        {isReordering && <span className="quiet">Save the order first.</span>}
        {isPublishing && <span role="status">{line}</span>}
      </div>
    </div>
  )
}

function isReady({ account, hasProblem, isReordering }: PublishRowProps): boolean {
  return !hasProblem && !isReordering && STATES_WITH_ACCESS.includes(account?.state)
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
