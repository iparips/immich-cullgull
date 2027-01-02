import { type ReactNode, useState } from 'react'
import type { QueueView } from '../../../wire/models/queue-view'
import { QueueText } from '../../hooks/queueing/queue-text'
import type { QueueActions } from '../../hooks/queueing/use-queue'
import { ZonedTimes } from '../../zoned-times'

type PostingTimes = NonNullable<QueueView['times']>

/** In the order to show. A weekday is 0 for Sunday, as the server has it. */
const DAYS = [
  { weekday: 1, name: 'Mon' },
  { weekday: 2, name: 'Tue' },
  { weekday: 3, name: 'Wed' },
  { weekday: 4, name: 'Thu' },
  { weekday: 5, name: 'Fri' },
  { weekday: 6, name: 'Sat' },
  { weekday: 0, name: 'Sun' },
]

export interface PostingTimesFormProps {
  view: QueueView
  queue: QueueActions
  /** In the browser's zone until one is saved. */
  times: ZonedTimes
}

/** When groups go out. Each change is saved at once. */
export function PostingTimesForm({ view, queue, times }: PostingTimesFormProps): ReactNode {
  const saved = view.times ?? { weekdays: [], clockTime: '18:00', timeZone: times.timeZone }
  const [typed, setTyped] = useState<PostingTimes | null>(null)
  const shown = typed ?? saved
  const change = (fields: Partial<PostingTimes>) => {
    const changed = { ...shown, ...fields }
    setTyped(changed)
    // The box is empty while a time is being typed.
    if (changed.clockTime !== '') queue.saveTimes(changed)
  }
  const isSaved = typed !== null && typed.clockTime !== '' && !queue.isChanging
  return (
    <section className="posting-times" aria-label="Schedule">
      <h3>Schedule</h3>
      <Weekdays chosen={shown.weekdays} onChange={(weekdays) => change({ weekdays })} />
      <label>
        At
        <input
          type="time"
          value={shown.clockTime}
          onChange={({ target }) => change({ clockTime: target.value })}
        />
      </label>
      <label>
        Time zone
        <select
          value={shown.timeZone}
          onChange={({ target }) => change({ timeZone: target.value })}
        >
          {listZones(saved.timeZone, ZonedTimes.buildForBrowser().timeZone).map((timeZone) => (
            <option key={timeZone}>{timeZone}</option>
          ))}
        </select>
      </label>
      {isSaved && <SaveResult refusal={queue.refusal} />}
      {QueueText.listUpcoming(view, times).map((line, index) => (
        <p key={line} className={index > 0 ? 'quiet' : undefined}>
          {line}
        </p>
      ))}
    </section>
  )
}

interface WeekdaysProps {
  chosen: readonly number[]
  onChange: (weekdays: readonly number[]) => void
}

function Weekdays({ chosen, onChange }: WeekdaysProps): ReactNode {
  const toggle = (weekday: number) =>
    onChange(
      chosen.includes(weekday) ? chosen.filter((day) => day !== weekday) : [...chosen, weekday],
    )
  return (
    <fieldset>
      <legend>Post on</legend>
      {DAYS.map(({ weekday, name }) => (
        <label key={weekday}>
          <input
            type="checkbox"
            checked={chosen.includes(weekday)}
            onChange={() => toggle(weekday)}
          />
          {name}
        </label>
      ))}
    </fieldset>
  )
}

function SaveResult({ refusal }: { refusal: string | null }): ReactNode {
  if (refusal !== null) return <p role="alert">{`Not saved. ${refusal}`}</p>
  return (
    <p className="quiet" role="status">
      Saved
    </p>
  )
}

/** With the saved zone and the browser's own, which a browser can leave out of those it lists. */
function listZones(...others: readonly string[]): string[] {
  return [...new Set([...Intl.supportedValuesOf('timeZone'), ...others])].sort()
}
