import type { PostingTimes } from './models/posting-times'
import { ZoneClock } from './zone-clock'

const DAY_MS = 86_400_000
/** From the day of the moment asked about, which may be over, to the same weekday a week later. */
const DAYS_AHEAD = Array.from({ length: 8 }, (_, index) => index)

/** The posting times as moments. */
export class PostingCalendar {
  private readonly clock: ZoneClock | null

  /** Null for none saved. */
  constructor(private readonly times: PostingTimes | null) {
    this.clock = times === null ? null : new ZoneClock(times.timeZone)
  }

  /** The first one later than that. Null when no day is chosen. */
  findNext(afterMs: number): number | null {
    const { times, clock } = this
    if (times === null || clock === null) return null
    const wallMs = clock.readWallMs(afterMs)
    const midnightMs = wallMs - (wallMs % DAY_MS)
    const [hours, minutes] = times.clockTime.split(':').map(Number)
    const timeOfDayMs = (hours * 60 + minutes) * 60_000
    const day = DAYS_AHEAD.map((count) => midnightMs + count * DAY_MS)
      .filter((dayMs) => times.weekdays.includes(new Date(dayMs).getUTCDay()))
      .find((dayMs) => clock.findMoment(dayMs + timeOfDayMs) > afterMs)
    return day === undefined ? null : clock.findMoment(day + timeOfDayMs)
  }

  /** In order. Empty when no day is chosen. */
  listNext(afterMs: number, count: number): number[] {
    return Array.from({ length: count }).reduce<number[]>((moments) => {
      const next = this.findNext(moments.at(-1) ?? afterMs)
      return next === null ? moments : [...moments, next]
    }, [])
  }
}
