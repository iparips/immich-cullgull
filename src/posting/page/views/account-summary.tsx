import type { ReactNode } from 'react'
import type { ConnectionView } from '../../wire/models/connection-view'
import { AccessLine } from '../access-line'
import type { Connection } from '../hooks/use-connection'
import type { ZonedTimes } from '../zoned-times'

interface AccountSummaryProps {
  account: NonNullable<ConnectionView['account']>
  connection: Connection
  onReplace: () => void
  times: ZonedTimes
}

/** The account, when its access ends, and the one button its state calls for. */
export function AccountSummary(props: AccountSummaryProps): ReactNode {
  const { account, connection, onReplace, times } = props
  const { username, server, state } = account
  return (
    <div className="account" data-state={state}>
      <div>
        <p>{`${username} on ${server}`}</p>
        <p className="access">{AccessLine.describe(account, times)}</p>
      </div>
      {state === 'connected' ? (
        <button onClick={onReplace}>Connect another account</button>
      ) : (
        <button
          className="main"
          disabled={connection.isConnecting}
          onClick={() => connection.connect(server)}
        >
          Connect again
        </button>
      )}
    </div>
  )
}
