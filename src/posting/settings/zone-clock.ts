const DAY_MS = 86_400_000
const MINUTE_MS = 60_000

/** What the clocks of a time zone show. A wall time is written as if it were UTC. */
export class ZoneClock {
  private readonly format: Intl.DateTimeFormat

  constructor(timeZone: string) {
    this.format = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      calendar: 'iso8601',
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    })
  }

  /** What the zone's clocks show then, as if it were UTC. */
  readWallMs(ms: number): number {
    const fields = Object.fromEntries(
      this.format.formatToParts(ms).map(({ type, value }) => [type, Number(value)]),
    )
    const { year, month, day, hour, minute, second } = fields
    return Date.UTC(year, month - 1, day, hour, minute, second)
  }

  /** The first moment when they show it. The moment of the jump for a time that is skipped. */
  findMoment(wallMs: number): number {
    const [earlierMs, laterMs] = this.listCandidates(wallMs)
    const shown = [earlierMs, laterMs].find((ms) => this.readWallMs(ms) === wallMs)
    return shown ?? this.findJump(earlierMs, laterMs, wallMs)
  }

  /** By the zone's offsets a day before and a day after, the earlier moment first. */
  private listCandidates(wallMs: number): number[] {
    return [wallMs - DAY_MS, wallMs + DAY_MS]
      .map((ms) => wallMs - (this.readWallMs(ms) - ms))
      .sort((a, b) => a - b)
  }

  /** The first minute between them at which the clocks show a later time than the one skipped. */
  private findJump(fromMs: number, toMs: number, wallMs: number): number {
    if (toMs - fromMs <= MINUTE_MS) return toMs
    const middleMs = fromMs + Math.floor((toMs - fromMs) / MINUTE_MS / 2) * MINUTE_MS
    return this.readWallMs(middleMs) > wallMs
      ? this.findJump(fromMs, middleMs, wallMs)
      : this.findJump(middleMs, toMs, wallMs)
  }
}
