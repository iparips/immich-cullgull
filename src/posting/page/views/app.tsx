import type { ReactNode } from 'react'
import type { PostsApi } from '../../page-api'
import { useConnection } from '../hooks/use-connection'
import type { ZonedTimes } from '../zoned-times'
import { ConnectionPanel } from './connection-panel'

interface AppProps {
  api: PostsApi
  onApprove: () => void
  times: ZonedTimes
}

export function App({ api, onApprove, times }: AppProps): ReactNode {
  return <ConnectionPanel connection={useConnection(api, onApprove)} times={times} />
}
