import type { ReactNode } from 'react'
import type { EarlierPostView } from '../../../wire/models/earlier-post-view'
import type { ZonedTimes } from '../../zoned-times'

interface EarlierPostsProps {
  /** Newest first. */
  posts: readonly EarlierPostView[]
  times: ZonedTimes
}

/** Over a picture that went out before: when, with a link to each post. */
export function EarlierPosts({ posts, times }: EarlierPostsProps): ReactNode {
  if (posts.length === 0) return null
  return (
    <div className="earlier-posts">
      Already published on
      {posts.map(({ link, publishedAt }) => (
        <a key={link} href={link} target="_blank" rel="noreferrer">
          {times.writeDay(publishedAt)}
        </a>
      ))}
    </div>
  )
}
