import { type ReactNode, useState } from 'react'
import type { Connection } from '../hooks/use-connection'
import { AccountSummary } from './account-summary'
import { AddressForm } from './address-form'

/** The page's header with the account, and under it the way to connect one. */
export function ConnectionPanel({ connection }: { connection: Connection }): ReactNode {
  const [isReplacing, setIsReplacing] = useState(false)
  const { view, failure } = connection
  const account = view?.account ?? null
  const needsAccount = view !== null && account === null
  const alert = failure === null ? null : <p role="alert">{failure}</p>
  return (
    <>
      <header>
        <h1>Cullgull Posts</h1>
        {account && (
          <AccountSummary
            account={account}
            connection={connection}
            onReplace={() => setIsReplacing(true)}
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
