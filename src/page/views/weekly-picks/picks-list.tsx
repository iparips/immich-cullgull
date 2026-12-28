import { Fragment } from 'react'
import type { WeeklyPicks } from '../../../wire/models/weekly-picks'
import { PicksMarkdown } from '../../hooks/weekly-picks/picks-markdown'
import { PicksReport } from '../../hooks/weekly-picks/picks-report'
import type { CullSession } from '../../session/cull-session'

interface PicksListProps {
  session: CullSession
  weeklyPicks: WeeklyPicks
  /** Its line is marked. Null when none is large. */
  largeId: string | null
}

/** The list, and what was left out of it. */
export function PicksList({ session, weeklyPicks, largeId }: PicksListProps) {
  const { album } = session.state
  const lines = PicksMarkdown.buildLines(weeklyPicks)
  const keptIds = lines.flatMap(({ photoIds }) => photoIds).filter((id) => album.isKept(id))
  return (
    <>
      {lines.length > 0 && (
        <pre>
          {lines.map(({ text, photoIds }, index) => (
            <Fragment key={index}>
              {index > 0 && '\n'}
              {largeId !== null && photoIds.includes(largeId) ? <mark>{text}</mark> : text}
            </Fragment>
          ))}
        </pre>
      )}
      {PicksReport.describe(weeklyPicks, keptIds.length).map((line) => (
        <p key={line}>{line}</p>
      ))}
    </>
  )
}
