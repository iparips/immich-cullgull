import type { ReactNode } from 'react'
import type { PostsView } from '../../../wire/models/posts-view'
import type { Connection } from '../../hooks/use-connection'
import type { Posts } from '../../hooks/use-posts'
import type { InboxLine } from '../../inbox/inbox-line'
import { RefreshButton } from '../group-pages/refresh-button'
import { InboxRow } from './inbox-row'

interface InboxPageProps {
  posts: Posts
  view: PostsView
  connection: Connection
  lines: readonly InboxLine[]
  /** How many groups are queued. Null when none is. */
  queued: string | null
}

/** Everything that needs the user, the most pressing first. */
export function InboxPage({ posts, view, connection, lines, queued }: InboxPageProps): ReactNode {
  const hasAlbum = view.album !== null
  const server = connection.view?.account?.server
  const connectAgain = () => {
    if (server !== undefined) connection.connect(server)
  }
  return (
    <>
      <div className="group-heading">
        <h2>What needs you</h2>
        <RefreshButton posts={posts} isDisabled={!hasAlbum} />
      </div>
      {!hasAlbum && (
        <p>
          Choose the album to post from under <a href="#/groups">Groups</a>.
        </p>
      )}
      {hasAlbum && lines.length === 0 && <NothingNeeded queued={queued} />}
      <ul className="inbox">
        {lines.map((line, index) => (
          <InboxRow
            key={`${index} ${line.step.href}`}
            line={line}
            isFirst={index === 0}
            isConnecting={connection.isConnecting}
            onConnect={connectAgain}
          />
        ))}
      </ul>
    </>
  )
}

function NothingNeeded({ queued }: { queued: string | null }): ReactNode {
  return (
    <>
      <p className="quiet">Nothing needs you.</p>
      {queued !== null && (
        <>
          <p>{queued}</p>
          <p>
            <a className="button main" href="#/queue">
              Open Queue
            </a>
          </p>
        </>
      )}
    </>
  )
}
