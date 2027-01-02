const MS_PER_MINUTE = 60_000
/** After the first try. */
const WAITS_MS = [5, 30, 120].map((minutes) => minutes * MS_PER_MINUTE)

export class RetryTimes {
  /** The first of the three that is later than now. Null when all are over. */
  static findNext(firstTryMs: number, nowMs: number): number | null {
    return WAITS_MS.map((waitMs) => firstTryMs + waitMs).find((ms) => ms > nowMs) ?? null
  }
}
