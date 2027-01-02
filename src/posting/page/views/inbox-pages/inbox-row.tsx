import type { ReactNode } from 'react'
import { PostsApi } from '../../../page-api'
import type { InboxLine } from '../../inbox/inbox-line'

interface InboxRowProps {
  line: InboxLine
  /** Its step is the next one to take. */
  isFirst: boolean
  isConnecting: boolean
  onConnect: () => void
}

export function InboxRow({ line, isFirst, isConnecting, onConnect }: InboxRowProps): ReactNode {
  const { title, reason, step, pictureKey } = line
  return (
    <li>
      <div className="inbox-picture">
        {pictureKey !== null && <img src={PostsApi.getPhotoUrl(pictureKey, 1)} alt="" />}
      </div>
      <div>
        <p>{title}</p>
        {reason !== null && <p data-warns="true">{reason}</p>}
      </div>
      {step.href === null ? (
        <button
          className={isFirst ? 'main' : undefined}
          disabled={isConnecting}
          onClick={onConnect}
        >
          {step.label}
        </button>
      ) : (
        <a
          className={isFirst ? 'button main' : 'button'}
          href={step.href}
          aria-label={`${step.label}: ${title}`}
        >
          {step.label}
        </a>
      )}
    </li>
  )
}
