import type { ReactNode } from 'react'
import type { PublishedPostView } from '../../../wire/models/published-post-view'
import { GroupContents } from '../../group-contents'
import { Quantity } from '../../quantity'
import type { ZonedTimes } from '../../zoned-times'
import { HistoryPost } from './history-post'

interface HistoryPageProps {
  /** Newest first. */
  history: readonly PublishedPostView[]
  /** Null opens the newest. */
  openId: number | null
  times: ZonedTimes
}

/** One published post, and a row for each other one. */
export function HistoryPage({ history, openId, times }: HistoryPageProps): ReactNode {
  if (history.length === 0) return <p className="quiet">Nothing published yet.</p>
  const [newest] = history
  const open = openId === null ? newest : history.find(({ postId }) => postId === openId)
  const others = history.filter((post) => post !== open)
  return (
    <>
      {open ? (
        <HistoryPost key={open.postId} post={open} times={times} />
      ) : (
        <p>This post is not in the History.</p>
      )}
      {others.length > 0 && <h2>{open === newest ? 'Earlier' : 'Other posts'}</h2>}
      <ul className="groups">
        {others.map((post) => (
          <li key={post.postId}>
            <a href={`#/history/${post.postId}`}>
              {GroupContents.getTitle(post)}
              <span>
                {`${Quantity.write(post.altTexts.length, 'photo')}, ${times.writeDay(post.publishedAt)}`}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}
