import type { PostsView } from '../wire/models/posts-view'

const DAY = { day: 'numeric', month: 'long', year: 'numeric' } as const
const MOMENT = {
  ...DAY,
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZoneName: 'shortOffset',
} as const

/** Writes every date and time on the page, each with its zone. */
export class ZonedTimes {
  constructor(readonly timeZone: string) {}

  static buildForBrowser(): ZonedTimes {
    return new ZonedTimes(Intl.DateTimeFormat().resolvedOptions().timeZone)
  }

  /** In the zone saved in Settings, or else in this one. */
  withZoneOf(view: PostsView | null): ZonedTimes {
    return new ZonedTimes(view?.queue.times?.timeZone ?? this.timeZone)
  }

  /** Such as Fri 1 January 2027, 18:00 Europe/Paris (UTC+1). */
  writeMoment(isoTime: string): string {
    const parts = this.readParts(isoTime, MOMENT)
    const day = `${parts.weekday} ${parts.day} ${parts.month} ${parts.year}`
    const offset = ZonedTimes.nameOffset(parts.timeZoneName)
    return `${day}, ${parts.hour}:${parts.minute} ${this.timeZone} (${offset})`
  }

  /** Such as 3 August 2027 Europe/Paris. */
  writeDay(isoTime: string): string {
    const { day, month, year } = this.readParts(isoTime, DAY)
    return `${day} ${month} ${year} ${this.timeZone}`
  }

  private readParts(isoTime: string, options: Intl.DateTimeFormatOptions): Record<string, string> {
    const format = new Intl.DateTimeFormat('en-AU', { ...options, timeZone: this.timeZone })
    return Object.fromEntries(
      format.formatToParts(new Date(isoTime)).map(({ type, value }) => [type, value]),
    )
  }

  /** Intl writes GMT+1, and GMT alone at zero. */
  private static nameOffset(intlName: string): string {
    return intlName === 'GMT' ? 'UTC+0' : intlName.replace('GMT', 'UTC')
  }
}
