import { type ReactNode, useState } from 'react'
import type { Connection } from '../hooks/use-connection'
import type { ZonedTimes } from '../zoned-times'
import { AccountSummary } from './account-summary'
import { AddressForm } from './address-form'

interface ConnectionPanelProps {
  connection: Connection
  times: ZonedTimes
  /** The links to the pages, once there are any to show. */
  bar: ReactNode
}

/** The page's header with the account, and under it the way to connect one. */
export function ConnectionPanel({ connection, times, bar }: ConnectionPanelProps): ReactNode {
  const [isReplacing, setIsReplacing] = useState(false)
  const { view, failure } = connection
  const account = view?.account ?? null
  const needsAccount = view !== null && account === null
  const alert = failure === null ? null : <p role="alert">{failure}</p>
  return (
    <>
      <header>
        <h1>Cullgull Posts</h1>
        {bar}
        {account && (
          <AccountSummary
            account={account}
            connection={connection}
            onReplace={() => setIsReplacing(true)}
            times={times}
          />
        )}
      </header>
      {needsAccount || isReplacing ? (
        <AddressForm
          connection={connection}
          alert={alert}
          onCancel={needsAccount ? null : () => setIsReplacing(false)}
        />
      ) : (
        alert
      )}
    </>
  )
}
