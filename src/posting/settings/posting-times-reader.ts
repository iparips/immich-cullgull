import { BadRequest } from '../../shared/server'
import { PostingTimes } from './models/posting-times'

const CLOCK_TIME = /^([01]\d|2[0-3]):[0-5]\d$/

interface PostingTimesRequest {
  weekdays: readonly number[]
  clockTime: string
  timeZone: string
}

/** Checks the posting times that the page sent. */
export class PostingTimesReader {
  /** Sorts the weekdays. Throws BadRequest for a day, a time or a zone that does not exist. */
  static read(body: unknown): PostingTimes {
    if (!PostingTimesReader.isPostingTimes(body)) {
      throw new BadRequest('The request has no posting times that exist.')
    }
    const weekdays = [...new Set(body.weekdays)].sort((a, b) => a - b)
    return new PostingTimes(weekdays, body.clockTime, body.timeZone)
  }

  private static isPostingTimes(body: unknown): body is PostingTimesRequest {
    const { weekdays, clockTime, timeZone } = (body ?? {}) as Partial<
      Record<keyof PostingTimesRequest, unknown>
    >
    return (
      Array.isArray(weekdays) &&
      weekdays.every((day) => PostingTimesReader.isWeekday(day)) &&
      typeof clockTime === 'string' &&
      CLOCK_TIME.test(clockTime) &&
      typeof timeZone === 'string' &&
      PostingTimesReader.isTimeZone(timeZone)
    )
  }

  private static isWeekday(day: unknown): boolean {
    return Number.isInteger(day) && Number(day) >= 0 && Number(day) <= 6
  }

  private static isTimeZone(timeZone: string): boolean {
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone })
      return true
    } catch {
      return false
    }
  }
}
