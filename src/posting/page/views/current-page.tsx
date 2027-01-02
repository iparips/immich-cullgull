import type { ReactNode } from 'react'
import type { PostsApi } from '../../page-api'
import type { ServerLimits } from '../../pixelfed/models/server-limits'
import { TagPattern } from '../../rules'
import type { PostsView } from '../../wire/models/posts-view'
import type { Grouping } from '../hooks/grouping/use-grouping'
import { QueueText } from '../hooks/queueing/queue-text'
import type { QueueActions } from '../hooks/queueing/use-queue'
import type { PageAccount } from '../hooks/sending/use-publishing'
import type { PageAddress } from '../hooks/use-address'
import type { Connection } from '../hooks/use-connection'
import type { Posts } from '../hooks/use-posts'
import type { InboxLine } from '../inbox/inbox-line'
import type { ZonedTimes } from '../zoned-times'
import { GroupPage } from './group-pages/group-page'
import { GroupsPage } from './group-pages/groups-page'
import { HistoryPage } from './history/history-page'
import { InboxPage } from './inbox-pages/inbox-page'
import { QueuePage } from './queue-pages/queue-page'
import { SettingsPage } from './settings-pages/settings-page'
import { UngroupedPage } from './ungrouped-pages/ungrouped-page'

const pattern = new TagPattern()

interface CurrentPageProps {
  address: PageAddress
  api: PostsApi
  posts: Posts
  view: PostsView
  limits: ServerLimits
  /** Null until it is read. */
  account: PageAccount | null
  grouping: Grouping
  queue: QueueActions
  times: ZonedTimes
  connection: Connection
  /** What the Inbox shows. */
  lines: readonly InboxLine[]
}

/** The page that the address names. */
export function CurrentPage({ address, ...props }: CurrentPageProps): ReactNode {
  const { api, posts, view, limits, account, grouping, queue, times } = props
  switch (address.page) {
    case 'inbox':
      return <InboxPage {...props} queued={QueueText.describeQueued(view.queue, times)} />
    case 'groups':
      return <GroupsPage {...{ api, posts, view, times }} />
    case 'ungrouped':
      return <UngroupedPage {...{ posts, view, grouping, pattern, times }} />
    case 'history':
      return <HistoryPage history={view.history} openId={address.postId} times={times} />
    case 'queue':
      return <QueuePage {...{ posts, view, limits, account, queue, times }} />
    case 'settings':
      return (
        <SettingsPage
          posts={posts}
          mistral={view.mistral}
          view={view.queue}
          queue={queue}
          times={times}
        />
      )
    case 'group': {
      const group = view.groups.find(({ postId }) => postId === address.postId)
      return <GroupPage key={address.postId} {...props} group={group} />
    }
  }
}
