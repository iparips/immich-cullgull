import type { ReactNode } from 'react'
import type { QueueView } from '../../../wire/models/queue-view'
import { QueueText } from '../../hooks/queueing/queue-text'
import type { QueueActions } from '../../hooks/queueing/use-queue'

interface QueueHeadingProps {
  view: QueueView
  queue: QueueActions
}

/** The posting times, and the way to change them or to hold the Queue. */
export function QueueHeading({ view, queue }: QueueHeadingProps): ReactNode {
  const { times, pausedBy } = view
  const hasTimes = times !== null && times.weekdays.length > 0
  return (
    <div className="group-heading">
      <h2>{QueueText.describeTimes(times)}</h2>
      <div className="buttons">
        <a className={hasTimes ? 'button' : 'button main'} href="#/settings">
          {hasTimes ? 'Schedule' : 'Choose posting times'}
        </a>
        {hasTimes && pausedBy === null && (
          <button disabled={queue.isChanging} onClick={queue.pause}>
            Pause
          </button>
        )}
        {pausedBy !== null && (
          <button className="main" disabled={queue.isChanging} onClick={queue.resume}>
            Resume
          </button>
        )}
      </div>
    </div>
  )
}
