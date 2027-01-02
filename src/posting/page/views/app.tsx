import type { ReactNode } from 'react'
import type { PostsApi } from '../../page-api'
import { useGrouping } from '../hooks/grouping/use-grouping'
import { useMoveToHistory } from '../hooks/sending/use-move-to-history'
import { useAddress } from '../hooks/use-address'
import { useConnection } from '../hooks/use-connection'
import { usePosts } from '../hooks/use-posts'
import type { ZonedTimes } from '../zoned-times'
import { ConnectionPanel } from './connection-panel'
import { CurrentPage } from './current-page'
import { GroupingNotice } from './grouping-notice'
import { PageBar } from './page-bar'

interface AppProps {
  api: PostsApi
  onApprove: () => void
  times: ZonedTimes
}

export function App({ api, onApprove, times }: AppProps): ReactNode {
  const connection = useConnection(api, onApprove)
  const posts = usePosts(api)
  const grouping = useGrouping(api, posts)
  const address = useAddress()
  const { view, failure } = posts
  useMoveToHistory(address, view)
  const limits = view?.limits
  return (
    <>
      <ConnectionPanel
        connection={connection}
        times={times}
        bar={limits && <PageBar address={address} looseCount={view.loosePhotos.length} />}
      />
      <main>
        {failure !== null && <p role="alert">{failure}</p>}
        {view && limits && (
          <CurrentPage
            {...{ address, api, posts, view, limits, grouping, times }}
            account={connection.view?.account ?? null}
          />
        )}
      </main>
      <GroupingNotice grouping={grouping} />
    </>
  )
}
