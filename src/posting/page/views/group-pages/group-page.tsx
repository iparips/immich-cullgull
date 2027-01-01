import type { ReactNode } from 'react'
import type { PostsApi } from '../../../page-api'
import type { ServerLimits } from '../../../pixelfed/models/server-limits'
import { PostChecker } from '../../../rules'
import type { GroupView } from '../../../wire/models/posts-view'
import { GroupContents } from '../../group-contents'
import type { Posts } from '../../hooks/use-posts'
import { CaptionBox } from './caption-box'
import { PhotoCard } from './photo-card'
import { RefreshButton } from './refresh-button'

interface GroupPageProps {
  api: PostsApi
  posts: Posts
  /** Undefined when the last refresh did not find it. */
  group: GroupView | undefined
  limits: ServerLimits
}

/** One group as it will be sent, its text, and what stops it. */
export function GroupPage({ api, posts, group, limits }: GroupPageProps): ReactNode {
  if (group === undefined) {
    return (
      <>
        <p>This group is no longer in the album.</p>
        <a href="#/groups">All groups</a>
      </>
    )
  }
  const checker = new PostChecker(limits)
  const problems = checker.findProblems(group)
  const sentPhotos = checker.listSentPhotos(group)
  return (
    <>
      <div className="group-heading">
        <div>
          <h2>{group.name}</h2>
          <p className="quiet">{GroupContents.describe(group)}</p>
        </div>
        <RefreshButton posts={posts} />
      </div>
      {problems.length > 0 && (
        <ul className="notice" aria-label="Problems">
          {problems.map((problem, index) => (
            <li key={`${index} ${problem}`}>{problem}</li>
          ))}
        </ul>
      )}
      <ol className="photos">
        {group.photos.map((photo, index) => (
          <PhotoCard
            key={photo.assetId}
            api={api}
            posts={posts}
            postId={group.postId}
            photo={photo}
            position={index + 1}
            limits={limits}
            isSent={sentPhotos.includes(photo)}
          />
        ))}
      </ol>
      <CaptionBox api={api} posts={posts} group={group} limits={limits} />
    </>
  )
}
