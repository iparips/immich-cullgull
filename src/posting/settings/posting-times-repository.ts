import type { SqlDatabase } from '../store'
import { PostingTimes } from './models/posting-times'

const SAVE = `INSERT OR REPLACE INTO posting_times (id, weekdays, clock_time, time_zone)
  VALUES (1, ?, ?, ?)`

interface PostingTimesRow {
  weekdays: string
  clock_time: string
  time_zone: string
}

/**
 * Keeps the days, the time and the zone that groups go out at, in the database.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class PostingTimesRepository {
  constructor(private readonly database: SqlDatabase) {}

  /** Null until they are saved for the first time. */
  find(): PostingTimes | null {
    const statement = this.database.prepare('SELECT * FROM posting_times')
    const row = statement.get() as PostingTimesRow | null | undefined
    if (!row) return null
    return new PostingTimes(JSON.parse(row.weekdays) as number[], row.clock_time, row.time_zone)
  }

  save({ weekdays, clockTime, timeZone }: PostingTimes): void {
    this.database.prepare(SAVE).run(JSON.stringify(weekdays), clockTime, timeZone)
  }
}
