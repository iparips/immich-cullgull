import type { QueueView } from '../../../wire/models/queue-view'
import { Quantity } from '../../quantity'
import type { ZonedTimes } from '../../zoned-times'

/** What the pages say of the Queue. */
export class QueueText {
  /** The lines under the posting times in Settings. */
  static listUpcoming({ pausedBy, postIds, dates }: QueueView, times: ZonedTimes): string[] {
    if (pausedBy !== null) return ['The Queue is paused.']
    if (dates.length === 0) return []
    const next = `One group goes out each time. Next: ${times.writeMoment(dates[0])}.`
    if (postIds.length === 0) return [next]
    const groups = Quantity.write(postIds.length, 'group')
    const last = times.writeMoment(dates[postIds.length - 1])
    return [next, `With ${groups} queued, the last goes out on ${last}.`]
  }
}
