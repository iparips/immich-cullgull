import type { QueueView } from '../../../wire/models/queue-view'
import { Quantity } from '../../quantity'
import type { ZonedTimes } from '../../zoned-times'
import type { PageAccount } from '../sending/use-publishing'

/** From Monday. A weekday is 0 for Sunday, as the server has it. */
const WEEK = [1, 2, 3, 4, 5, 6, 0]
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const DAY_LIST = new Intl.ListFormat('en-AU', { type: 'conjunction' })

/** What the pages say of the Queue. TurnText says what the latest posting time did. */
export class QueueText {
  /** Such as Monday, Wednesday and Friday at 18:00 Europe/Paris. */
  static describeTimes(times: QueueView['times']): string {
    if (times === null || times.weekdays.length === 0) return 'No posting times yet.'
    const { weekdays, clockTime, timeZone } = times
    const names = WEEK.filter((day) => weekdays.includes(day)).map((day) => DAY_NAMES[day])
    const days = names.length === WEEK.length ? 'Every day' : DAY_LIST.format(names)
    return `${days} at ${clockTime} ${timeZone}`
  }

  static describeCount(view: QueueView, times: ZonedTimes): string {
    const { length } = view.postIds
    if (length === 0) return 'No group is queued. Approve one on its page, under Groups.'
    return QueueText.addLastDate(`${Quantity.write(length, 'group')}.`, view, times)
  }

  /** Null while it runs. */
  static describePause({ pausedBy }: QueueView, account: PageAccount | null): string | null {
    switch (pausedBy) {
      case null:
        return null
      case 'user':
        return 'Paused. Nothing goes out.'
      case 'access':
        return 'Paused, since Cullgull has lost its access to Pixelfed. Connect again, and the Queue goes on.'
      case 'account': {
        const place = account ? `@${account.username} on ${account.server}` : 'it'
        return `Paused, since another account is connected. Press "Resume" to post these groups to ${place}.`
      }
    }
  }

  /** Why it paused itself. Null when it runs, or the user paused it. */
  static describeOwnPause(pausedBy: QueueView['pausedBy']): string | null {
    if (pausedBy === 'access') return 'Cullgull has lost its access to Pixelfed.'
    return pausedBy === 'account' ? 'Another account is connected.' : null
  }

  /** Such as 12 groups are queued. Null when none is. */
  static describeQueued(view: QueueView, times: ZonedTimes): string | null {
    const { length } = view.postIds
    if (length === 0) return null
    const count = `${Quantity.write(length, 'group')} ${length === 1 ? 'is' : 'are'} queued.`
    return QueueText.addLastDate(count, view, times)
  }

  /** That access expires before the last date. Null when it does not. */
  static describeExpiry(
    view: QueueView,
    account: PageAccount | null,
    times: ZonedTimes,
  ): string | null {
    const last = QueueText.findLastDate(view)
    if (last === null || account === null) return null
    if (Date.parse(last) <= Date.parse(account.expiresAt)) return null
    const day = times.writeDay(account.expiresAt)
    return `Access to Pixelfed expires on ${day}. Connect again before then, or the groups after it wait.`
  }

  /** For a group that joined last. */
  static describeApproval(name: string, view: QueueView, times: ZonedTimes): string {
    const date = QueueText.findLastDate(view)
    return date === null
      ? `${name} is in the Queue`
      : `${name} goes out on ${times.writeMoment(date)}`
  }

  /** What approving would do. The page adds a link to Settings when hasTimes is false. */
  static describeJoining(view: QueueView, times: ZonedTimes): string {
    if (!QueueText.hasTimes(view)) return 'Approved groups wait until you choose posting times.'
    const date = view.dates[view.postIds.length]
    return date ? `Would go out on ${times.writeMoment(date)}` : 'The Queue is paused.'
  }

  /** Of a queued group. date is null while there are none. */
  static describePlace(date: string | null, times: ZonedTimes): string {
    return date === null ? 'Queued' : `Goes out on ${times.writeMoment(date)}`
  }

  static hasTimes({ times }: QueueView): boolean {
    return times !== null && times.weekdays.length > 0
  }

  /** subject is the group's name, or It on its own page. */
  static describeRemoval(
    { reason, removedAt }: QueueView['removals'][number],
    subject: string,
    times: ZonedTimes,
  ): string {
    return `${subject} left the Queue on ${times.writeMoment(removedAt)}. ${reason}`
  }

  /** Of a group that left by itself. */
  static describeLeaving(reason: string): string {
    return `It left the Queue. ${reason}`
  }

  /** The lines under the posting times in Settings. */
  static listUpcoming(view: QueueView, times: ZonedTimes): string[] {
    const { pausedBy, postIds, dates } = view
    if (pausedBy !== null) return ['The Queue is paused.']
    if (dates.length === 0) return []
    const next = `One group goes out each time. Next: ${times.writeMoment(dates[0])}.`
    const last = QueueText.findLastDate(view)
    if (last === null) return [next]
    const groups = Quantity.write(postIds.length, 'group')
    return [next, `With ${groups} queued, the last goes out on ${times.writeMoment(last)}.`]
  }

  private static addLastDate(count: string, view: QueueView, times: ZonedTimes): string {
    const last = QueueText.findLastDate(view)
    return last === null ? count : `${count} The last goes out on ${times.writeMoment(last)}.`
  }

  /** Of the queued groups. Null without one, and without dates. */
  private static findLastDate({ postIds, dates }: QueueView): string | null {
    return dates[postIds.length - 1] ?? null
  }
}
