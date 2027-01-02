import { type SqlDatabase, SqlTransaction } from '../store'
import type { Turn, TurnOutcome } from './models/turn'

const OPEN = `INSERT OR REPLACE INTO turn (id, due_at, opened_at, trouble_since)
  VALUES (1, ?, ?, (SELECT trouble_since FROM turn WHERE outcome = 'unsent')) RETURNING *`
const COUNT_FROM = `INSERT INTO queue_state (id, count_from) VALUES (1, ?)
  ON CONFLICT (id) DO UPDATE SET count_from = excluded.count_from`
const IS_OPEN = 'outcome IS NULL AND due_at = ?'
const SAVE_TRY = `UPDATE turn SET first_try_at = ?, next_try_at = ?, waits_for = NULL
  WHERE ${IS_OPEN}`
const SAVE_NEXT_TRY = `UPDATE turn SET next_try_at = ?, waits_for = ? WHERE ${IS_OPEN}`
const SAVE_TROUBLE = `UPDATE turn SET waits_for = 'server', trouble = ?,
  trouble_since = coalesce(trouble_since, ?) WHERE ${IS_OPEN}`
const END = `UPDATE turn SET outcome = ?, post_id = ?, ended_at = ? WHERE ${IS_OPEN}`

interface TurnRow {
  due_at: string
  opened_at: string
  first_try_at: string | null
  next_try_at: string | null
  waits_for: Turn['waitsFor']
  trouble: string | null
  trouble_since: string | null
  outcome: TurnOutcome | null
  post_id: number | null
  ended_at: string | null
}

/**
 * Keeps the handling of the latest posting time, in the database. Once it is open, each change is
 * for that posting time, and does nothing when the turn has ended or is for another.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class TurnRepository {
  constructor(
    private readonly database: SqlDatabase,
    private readonly nowFn: () => number,
  ) {}

  /** The latest, open or ended. */
  find(): Turn | null {
    const row = this.database.prepare('SELECT * FROM turn').get() as TurnRow | null | undefined
    return row ? TurnRepository.buildTurn(row) : null
  }

  /** Replaces the latest, and counts later posting times from now, in one transaction. */
  open(dueAt: string): Turn {
    const openedAt = this.readTime()
    return SqlTransaction.run(this.database, () => {
      const row = this.database.prepare(OPEN).get(dueAt, openedAt) as TurnRow
      this.database.prepare(COUNT_FROM).run(openedAt)
      return TurnRepository.buildTurn(row)
    })
  }

  /** Waits for nothing any more, until saveNextTry or saveTrouble says so. */
  saveTry(dueAt: string, firstTryAt: string, nextTryAt: string | null): void {
    this.database.prepare(SAVE_TRY).run(firstTryAt, nextTryAt, dueAt)
  }

  saveNextTry(dueAt: string, nextTryAt: string, waitsFor: Turn['waitsFor']): void {
    this.database.prepare(SAVE_NEXT_TRY).run(nextTryAt, waitsFor, dueAt)
  }

  /** Waits for the server. Keeps the time of the first trouble. */
  saveTrouble(dueAt: string, trouble: string): void {
    this.database.prepare(SAVE_TROUBLE).run(trouble, this.readTime(), dueAt)
  }

  isOpen(dueAt: string): boolean {
    return Boolean(this.database.prepare(`SELECT id FROM turn WHERE ${IS_OPEN}`).get(dueAt))
  }

  end(dueAt: string, outcome: TurnOutcome, postId: number | null): void {
    this.database.prepare(END).run(outcome, postId, this.readTime(), dueAt)
  }

  private readTime(): string {
    return new Date(this.nowFn()).toISOString()
  }

  private static buildTurn(row: TurnRow): Turn {
    return {
      dueAt: row.due_at,
      openedAt: row.opened_at,
      firstTryAt: row.first_try_at,
      nextTryAt: row.next_try_at,
      waitsFor: row.waits_for,
      trouble: row.trouble,
      troubleSince: row.trouble_since,
      outcome: row.outcome,
      postId: row.post_id,
      endedAt: row.ended_at,
    }
  }
}
