import type { ReactNode } from 'react'
import type { AccountState, ConnectionView } from '../../wire/models/connection-view'
import type { Connection } from '../hooks/use-connection'

const DAY = new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })

const STATUS_LINES: Record<AccountState, (day: string) => string> = {
  connected: (day) => `Access expires on ${day}`,
  expiring: (day) => `Access expires on ${day}. Connect again before then.`,
  expired: (day) => `Access expired on ${day}.`,
  unreadable: () => 'Cullgull can no longer read its access to this account.',
}

interface AccountSummaryProps {
  account: NonNullable<ConnectionView['account']>
  connection: Connection
  onReplace: () => void
}

/** The account, when its access ends, and the one button its state calls for. */
export function AccountSummary(props: AccountSummaryProps): ReactNode {
  const { account, connection, onReplace } = props
  const { username, server, expiresAt, state } = account
  return (
    <div className="account" data-state={state}>
      <div>
        <p>{`${username} on ${server}`}</p>
        <p className="access">{STATUS_LINES[state](DAY.format(new Date(expiresAt)))}</p>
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
