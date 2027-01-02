import type { ReactNode } from 'react'
import type { PostsApi } from '../../page-api'
import { useAddress } from '../hooks/use-address'
import { useConnection } from '../hooks/use-connection'
import { usePosts } from '../hooks/use-posts'
import type { ZonedTimes } from '../zoned-times'
import { ConnectionPanel } from './connection-panel'
import { GroupPage } from './group-pages/group-page'
import { GroupsPage } from './group-pages/groups-page'
import { PageBar } from './page-bar'
import { UngroupedPage } from './ungrouped-pages/ungrouped-page'

interface AppProps {
  api: PostsApi
  onApprove: () => void
  times: ZonedTimes
}

export function App({ api, onApprove, times }: AppProps): ReactNode {
  const connection = useConnection(api, onApprove)
  const posts = usePosts(api)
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
        {limits && address.page === 'ungrouped' && <UngroupedPage posts={posts} view={view} />}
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
          />
        )}
      </main>
    </>
  )
}
