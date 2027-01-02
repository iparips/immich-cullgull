import type { ReactNode } from 'react'
import type { PostsApi } from '../../page-api'
import { useGrouping } from '../hooks/grouping/use-grouping'
import { useQueue } from '../hooks/queueing/use-queue'
import { useMoveToHistory } from '../hooks/sending/use-move-to-history'
import { useAddress } from '../hooks/use-address'
import { useConnection } from '../hooks/use-connection'
import { usePosts } from '../hooks/use-posts'
import { InboxLister } from '../inbox/inbox-lister'
import type { ZonedTimes } from '../zoned-times'
import { ConnectionPanel } from './connection-panel'
import { CurrentPage } from './current-page'
import { GroupingNotice } from './grouping-notice'
import { PageBar } from './page-bar'

interface AppProps {
  api: PostsApi
  onApprove: () => void
  /** In the browser's zone. */
  times: ZonedTimes
}

export function App({ api, onApprove, times: browserTimes }: AppProps): ReactNode {
  const connection = useConnection(api, onApprove)
  const posts = usePosts(api)
  const grouping = useGrouping(api, posts)
  const address = useAddress()
  const queue = useQueue(api, posts)
  const { view, failure } = posts
  const times = browserTimes.withZoneOf(view)
  useMoveToHistory(address, view)
  const limits = view?.limits
  const account = connection.view?.account ?? null
  const lines = view && limits ? new InboxLister(limits, times).listLines(view, account) : []
  return (
    <>
      <ConnectionPanel
        connection={connection}
        times={times}
        bar={
          limits && (
            <PageBar
              address={address}
              inboxCount={lines.length}
              looseCount={view.loosePhotos.length}
            />
          )
        }
      />
      <main>
        {failure !== null && <p role="alert">{failure}</p>}
        {view && limits && (
          <CurrentPage
            {...{ address, api, posts, view, limits, account, grouping, queue, times }}
            {...{ connection, lines }}
          />
        )}
      </main>
      <GroupingNotice grouping={grouping} />
    </>
  )
}
