import { type ReactNode, useState } from 'react'
import { PostsApi } from '../../../page-api'
import type { PublishedPostView } from '../../../wire/models/published-post-view'
import { GroupContents } from '../../group-contents'
import { Quantity } from '../../quantity'
import type { ZonedTimes } from '../../zoned-times'

interface HistoryPostProps {
  post: PublishedPostView
  times: ZonedTimes
}

/** A post as it was sent. */
export function HistoryPost({ post, times }: HistoryPostProps): ReactNode {
  const { postId, name, title, caption, altTexts, username, server, link, unpostedCount } = post
  const moment = times.writeMoment(post.publishedAt)
  const count = Quantity.write(altTexts.length, 'photo')
  return (
    <article className="published">
      <div className="published-name">
        <h2>{GroupContents.getTitle(post)}</h2>
        {title !== null && <span className="quiet">{name}</span>}
      </div>
      <p className="done">{`Published on ${moment} to @${username} on ${server}, ${count}`}</p>
      <ol className="photos">
        {altTexts.map((altText, index) => (
          <li key={index}>
            <HistoryPicture src={PostsApi.getHistoryPhotoUrl(postId, index + 1)} alt={altText} />
            <SentAltText altText={altText} position={index + 1} />
          </li>
        ))}
      </ol>
      <p className="sent-caption">{caption}</p>
      <a className="button" href={link} target="_blank" rel="noreferrer">
        Open on Pixelfed
      </a>
      {unpostedCount > 0 && <p className="notice">{describeUnposted(unpostedCount)}</p>}
    </article>
  )
}

/** Closed at first. The picture carries the same text for a screen reader. */
function SentAltText({ altText, position }: { altText: string; position: number }): ReactNode {
  if (altText === '') return <p className="quiet">No alt text</p>
  return (
    <details className="sent-alt-text">
      <summary aria-label={`Alt text of photo ${position}`}>Alt text</summary>
      <p>{altText}</p>
    </details>
  )
}

function HistoryPicture({ src, alt }: { src: string; alt: string }): ReactNode {
  const [hasFailed, setHasFailed] = useState(false)
  return (
    <div className="picture">
      {hasFailed ? (
        <p>Immich did not give this picture. Open the post on Pixelfed to see it.</p>
      ) : (
        <img src={src} alt={alt} onError={() => setHasFailed(true)} />
      )}
    </div>
  )
}

function describeUnposted(count: number): string {
  return count === 1
    ? '1 more photo has this tag, and was not posted. To post it, group it under Ungrouped.'
    : `${Quantity.writeNumber(count)} more photos have this tag, and were not posted. To post them, group them under Ungrouped.`
}
