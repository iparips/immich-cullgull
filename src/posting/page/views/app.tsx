import type { ReactNode } from 'react'
import type { PostsApi } from '../../page-api'
import type { PostsView } from '../../wire/models/posts-view'
import { useGrouping } from '../hooks/grouping/use-grouping'
import { useQueue } from '../hooks/queueing/use-queue'
import { useMoveToHistory } from '../hooks/sending/use-move-to-history'
import { type PageAddress, useAddress } from '../hooks/use-address'
import { useConnection } from '../hooks/use-connection'
import { usePosts } from '../hooks/use-posts'
import { InboxLister } from '../inbox/inbox-lister'
import { QueuePlaces } from '../queue-places'
import type { ZonedTimes } from '../zoned-times'
import { ApprovalNotice } from './approval-notice'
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
  const { view, failure } = posts
  const times = browserTimes.withZoneOf(view)
  const queue = useQueue(api, posts, times)
  useMoveToHistory(address, view)
  const limits = view?.limits
  const account = connection.view?.account ?? null
  const lines = view && limits ? new InboxLister(limits, times).listLines(view, account) : []
  return (
    <>
      <ConnectionPanel
        connection={connection}
        times={times}
        bar={limits && <AppBar address={address} view={view} inboxCount={lines.length} />}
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
      <div className="notices">
        <ApprovalNotice queue={queue} />
        <GroupingNotice grouping={grouping} />
      </div>
    </>
  )
}

interface AppBarProps {
  address: PageAddress
  view: PostsView
  inboxCount: number
}

function AppBar({ address, view, inboxCount }: AppBarProps): ReactNode {
  const isOpenQueued = address.page === 'group' && new QueuePlaces(view).isQueued(address.postId)
  return (
    <PageBar
      {...{ address, inboxCount, isOpenQueued }}
      looseCount={view.loosePhotos.length}
      queuedCount={view.queue.postIds.length}
    />
  )
}
