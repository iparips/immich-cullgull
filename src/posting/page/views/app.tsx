import type { ReactNode } from 'react'
import type { PostsApi } from '../../page-api'
import { TagPattern } from '../../rules'
import { useGrouping } from '../hooks/grouping/use-grouping'
import { useAddress } from '../hooks/use-address'
import { useConnection } from '../hooks/use-connection'
import { usePosts } from '../hooks/use-posts'
import type { ZonedTimes } from '../zoned-times'
import { ConnectionPanel } from './connection-panel'
import { GroupPage } from './group-pages/group-page'
import { GroupsPage } from './group-pages/groups-page'
import { GroupingNotice } from './grouping-notice'
import { PageBar } from './page-bar'
import { UngroupedPage } from './ungrouped-pages/ungrouped-page'

const pattern = new TagPattern()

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
        {limits && address.page === 'ungrouped' && (
          <UngroupedPage {...{ posts, view, grouping, pattern }} />
        )}
        {limits && address.page === 'groups' && (
          <GroupsPage api={api} posts={posts} view={view} times={times} />
        )}
        {limits && address.page === 'group' && (
          <GroupPage
            key={address.postId}
            api={api}
            posts={posts}
            group={view.groups.find(({ postId }) => postId === address.postId)}
            limits={limits}
            grouping={grouping}
          />
        )}
      </main>
      <GroupingNotice grouping={grouping} />
    </>
  )
}
