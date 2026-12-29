import type { ReactNode } from 'react'
import type { PostsApi } from '../../page-api'
import { useConnection } from '../hooks/use-connection'
import { ConnectionPanel } from './connection-panel'

export function App(props: { api: PostsApi; onApprove: () => void }): ReactNode {
  return <ConnectionPanel connection={useConnection(props.api, props.onApprove)} />
}
