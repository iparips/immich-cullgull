import { type SqlDatabase, SqlTransaction } from '../store'
import { ApprovedPhotos } from './approved-photos'
import { QueueEntry } from './models/queue-entry'
import { QueueRemoval } from './models/queue-removal'

const ADD = `INSERT INTO queue_entry (post_id, position, approved_photos, last_attempt_id)
  VALUES (?, (SELECT coalesce(max(position), 0) + 1 FROM queue_entry), ?, ?)
  ON CONFLICT (post_id) DO UPDATE SET approved_photos = excluded.approved_photos,
  last_attempt_id = excluded.last_attempt_id, edited_at = NULL`
const KEEP_REASON = `INSERT OR REPLACE INTO queue_removal (post_id, reason, removed_at)
  VALUES (?, ?, ?)`

interface QueueEntryRow {
  post_id: number
  approved_photos: string
  last_attempt_id: number | null
  edited_at: string | null
}

interface QueueRemovalRow {
  post_id: number
  reason: string
  removed_at: string
}

/**
 * Keeps the approved groups in the order they go out, and why one left by itself, in the database.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class QueueRepository {
  constructor(
    private readonly database: SqlDatabase,
    private readonly nowFn: () => number,
  ) {}

  /** In the order they go out. */
  list(): QueueEntry[] {
    const statement = this.database.prepare('SELECT * FROM queue_entry ORDER BY position')
    return (statement.all() as QueueEntryRow[]).map((row) => QueueRepository.buildEntry(row))
  }

  isQueued(postId: number): boolean {
    const statement = this.database.prepare('SELECT 1 FROM queue_entry WHERE post_id = ?')
    return Boolean(statement.get(postId))
  }

  /** At the end. One that is queued keeps its place. Deletes the reason it left for before. */
  add(postId: number, photos: ApprovedPhotos, lastAttemptId: number | null): void {
    SqlTransaction.run(this.database, () => {
      this.dismiss(postId)
      this.database.prepare(ADD).run(postId, JSON.stringify(photos.versions), lastAttemptId)
    })
  }

  /** With a reason, the page shows why. Does nothing for one that is not queued. */
  remove(postId: number, reason: string | null = null): void {
    SqlTransaction.run(this.database, () => {
      const statement = this.database.prepare(
        'DELETE FROM queue_entry WHERE post_id = ? RETURNING post_id',
      )
      const wasQueued = Boolean(statement.get(postId))
      if (wasQueued && reason !== null) {
        this.database.prepare(KEEP_REASON).run(postId, reason, this.readTime())
      }
    })
  }

  /** Those it does not name go last, and those not queued are ignored. */
  arrange(postIds: readonly number[]): void {
    SqlTransaction.run(this.database, () => {
      const queuedIds = this.list().map(({ postId }) => postId)
      const named = postIds.filter((id) => queuedIds.includes(id))
      const statement = this.database.prepare(
        'UPDATE queue_entry SET position = ? WHERE post_id = ?',
      )
      const ordered = [...new Set([...named, ...queuedIds])]
      ordered.forEach((postId, index) => statement.run(index + 1, postId))
    })
  }

  /** Does nothing for one that is not queued. */
  markEdited(postId: number): void {
    this.database
      .prepare('UPDATE queue_entry SET edited_at = ? WHERE post_id = ?')
      .run(this.readTime(), postId)
  }

  /** Oldest first. */
  listRemovals(): QueueRemoval[] {
    const statement = this.database.prepare('SELECT * FROM queue_removal ORDER BY removed_at')
    return (statement.all() as QueueRemovalRow[]).map(
      (row) => new QueueRemoval(row.post_id, row.reason, row.removed_at),
    )
  }

  dismiss(postId: number): void {
    this.database.prepare('DELETE FROM queue_removal WHERE post_id = ?').run(postId)
  }

  private readTime(): string {
    return new Date(this.nowFn()).toISOString()
  }

  private static buildEntry(row: QueueEntryRow): QueueEntry {
    const versions = JSON.parse(row.approved_photos) as Record<string, string>
    const photos = new ApprovedPhotos(versions)
    return new QueueEntry(row.post_id, photos, row.last_attempt_id, row.edited_at)
  }
}
