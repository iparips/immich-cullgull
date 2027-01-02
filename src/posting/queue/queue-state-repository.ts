import type { SqlDatabase } from '../store'
import { type PausedBy, QueueState } from './models/queue-state'

const SAVE = `INSERT OR REPLACE INTO queue_state
  (id, paused_by, count_from, account_server, account_id) VALUES (1, ?, ?, ?, ?)`

interface QueueStateRow {
  paused_by: PausedBy | null
  count_from: string | null
  account_server: string | null
  account_id: string | null
}

/**
 * Keeps whether the Queue runs, from when it counts and for which account, in the database.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class QueueStateRepository {
  constructor(private readonly database: SqlDatabase) {}

  /** Running, with nothing counted and no account, until something is saved. */
  find(): QueueState {
    const statement = this.database.prepare('SELECT * FROM queue_state')
    const row = statement.get() as QueueStateRow | null | undefined
    if (!row) return new QueueState(null, null, null)
    const { account_server: server, account_id: id } = row
    const account = server === null || id === null ? null : { server, id }
    return new QueueState(row.paused_by, row.count_from, account)
  }

  save({ pausedBy, countFrom, account }: QueueState): void {
    this.database
      .prepare(SAVE)
      .run(pausedBy, countFrom, account?.server ?? null, account?.id ?? null)
  }
}
