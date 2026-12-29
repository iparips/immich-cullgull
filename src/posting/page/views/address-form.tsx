import { type ReactNode, useState } from 'react'
import type { Connection } from '../hooks/use-connection'

interface AddressFormProps {
  connection: Connection
  alert: ReactNode
  /** Null when there is no account to go back to. */
  onCancel: (() => void) | null
}

export function AddressForm({ connection, alert, onCancel }: AddressFormProps): ReactNode {
  const [server, setServer] = useState('')
  const { isConnecting, connect } = connection
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        connect(server)
      }}
    >
      <h2>Connect Pixelfed</h2>
      <p>Type your server&apos;s address, then approve access there.</p>
      {alert}
      <label htmlFor="server">Server</label>
      <div className="address">
        <input id="server" value={server} onChange={(event) => setServer(event.target.value)} />
        <button type="submit" className="main" disabled={isConnecting}>
          {isConnecting ? 'Connecting' : 'Connect'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
