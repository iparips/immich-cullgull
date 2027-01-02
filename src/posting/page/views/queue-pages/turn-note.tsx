import type { ReactNode } from 'react'
import type { TurnView } from '../../../wire/models/queue-view'
import { TurnText } from '../../hooks/queueing/turn-text'
import type { ZonedTimes } from '../../zoned-times'

interface TurnNoteProps {
  turn: TurnView
  times: ZonedTimes
}

/** What the latest posting time did, with a link to its group. */
export function TurnNote({ turn, times }: TurnNoteProps): ReactNode {
  const line = new TurnText(times).describe(turn)
  if (line === null) return null
  const { before, name, after, warns } = line
  const page = turn.outcome === 'published' ? 'history' : 'groups'
  return (
    <p className={warns ? 'notice' : undefined} data-warns={warns}>
      {before}
      {name !== '' && <a href={`#/${page}/${turn.postId}`}>{name}</a>}
      {after}
    </p>
  )
}
