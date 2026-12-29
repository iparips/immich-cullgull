import { useEffect, useState } from 'react'
import type { PostsApi } from '../../page-api'
import type { ConnectionView } from '../../wire/models/connection-view'

export interface Connection {
  /** Null until the server answers. */
  view: ConnectionView | null
  /** Why the last sign-in failed, or why the page could not be read. */
  failure: string | null
  isConnecting: boolean
  connect: (server: string) => void
}

export function useConnection(api: PostsApi, onApprove: () => void): Connection {
  const [view, setView] = useState<ConnectionView | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const showError = (error: Error) => setFailure(error.message)
  useEffect(() => {
    const show = (read: ConnectionView) => {
      setView(read)
      setFailure(read.signInFailure)
    }
    api.readConnection().then(show, showError)
  }, [api])
  const connect = (server: string) => {
    setFailure(null)
    setIsConnecting(true)
    // Ends on success too, since the browser's Back button can bring this page back as it was.
    const stop = () => setIsConnecting(false)
    void api.startSignIn(server).then(onApprove, showError).finally(stop)
  }
  return { view, failure, isConnecting, connect }
}
