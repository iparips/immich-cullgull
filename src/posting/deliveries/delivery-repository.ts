import { PostingRefusal } from '../models/posting-refusal'
import type { RemotePost } from '../pixelfed/posts/models/remote-post'
import { type SqlDatabase, SqlTransaction, type SqlValue } from '../store'
import { AttemptFinder } from './attempt-finder'
import { DeliveryRows } from './delivery-rows'
import type { AttemptAccount } from './models/attempt-account'
import type { Delivery } from './models/delivery'
import type { Doubt } from './models/doubt'
import type { NewUpload } from './models/upload'

const PLATFORM = 'pixelfed'
const INTERRUPTED = 'Cullgull stopped while publishing.'

// No row comes back when the post is in any state but failed.
const BEGIN = `INSERT INTO delivery (post_id, platform, state, idempotency_key)
  VALUES (?, '${PLATFORM}', 'publishing', ?)
  ON CONFLICT (post_id, platform) DO UPDATE SET state = 'publishing', failure = NULL
  WHERE delivery.state = 'failed' RETURNING post_id`
const ADD_ATTEMPT = `INSERT INTO attempt
  (post_id, platform, server, account_id, username, caption, photo_count, started_at)
  VALUES (?, '${PLATFORM}', ?, ?, ?, ?, ?, ?)`
const ADD_UPLOAD = `INSERT INTO upload
  (attempt_id, position, asset_id, is_edited, alt_text, media_id, uploaded_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)`
const IS_LAST_ATTEMPT = `? = (SELECT max(id) FROM attempt
  WHERE attempt.post_id = delivery.post_id AND attempt.platform = delivery.platform)`
const MARK_CREATE_SENT = `UPDATE attempt SET create_sent_at = ? WHERE id = (
  SELECT ? FROM delivery WHERE post_id = ? AND platform = '${PLATFORM}' AND state = 'publishing'
  AND ${IS_LAST_ATTEMPT}) RETURNING id`
const SETTLE = `UPDATE delivery SET state = ?, failure = ?, doubt = ?, check_after = ?
  WHERE post_id = ? AND platform = '${PLATFORM}' AND state IN ('publishing', 'unknown')
  AND ${IS_LAST_ATTEMPT} RETURNING post_id`
const SAVE_PUBLISHED = `UPDATE delivery
  SET remote_id = ?, link = ?, published_at = ?, published_attempt_id = ?
  WHERE post_id = ? AND platform = '${PLATFORM}'`
const INTERRUPT = `UPDATE delivery SET state = 'unknown', doubt = ?
  WHERE platform = '${PLATFORM}' AND state = 'publishing'`
const LIST_UNKNOWN = `SELECT post_id FROM delivery
  WHERE platform = '${PLATFORM}' AND state = 'unknown' ORDER BY post_id`

/**
 * Keeps how far each post has come on Pixelfed, in the database. Each change is committed when its
 * method returns.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class DeliveryRepository {
  private readonly rows: DeliveryRows

  constructor(
    private readonly database: SqlDatabase,
    private readonly nowFn: () => number,
  ) {
    this.rows = new DeliveryRows(database, PLATFORM)
  }

  /** Null for a post never sent. */
  findDelivery(postId: number): Delivery | null {
    return this.rows.list(postId)[0] ?? null
  }

  listDeliveries(): Delivery[] {
    return this.rows.list(null)
  }

  /** While publishing, unknown or published, when nothing of the post may change. */
  isLocked(postId: number): boolean {
    const delivery = this.findDelivery(postId)
    return delivery !== null && delivery.state !== 'failed'
  }

  /** Throws PostingRefusal unless the post has no state or has failed. */
  begin(postId: number, account: AttemptAccount, caption: string, photoCount: number): Delivery {
    const { server, id, username } = account
    SqlTransaction.run(this.database, () => {
      if (!this.change(BEGIN, postId, crypto.randomUUID())) throw PostingRefusal.locked()
      this.database
        .prepare(ADD_ATTEMPT)
        .run(postId, server, id, username, caption, photoCount, this.readTime())
    })
    return this.rows.list(postId)[0]
  }

  saveUpload(attemptId: number, upload: NewUpload): void {
    const { position, assetId, isEdited, altText, mediaId } = upload
    const values = [assetId, isEdited ? 1 : 0, altText, mediaId, this.readTime()]
    SqlTransaction.run(this.database, () =>
      this.database.prepare(ADD_UPLOAD).run(attemptId, position, ...values),
    )
  }

  /** Throws unless the post is publishing and this is its last attempt. */
  markCreateSent(postId: number, attemptId: number): void {
    SqlTransaction.run(this.database, () => {
      if (!this.change(MARK_CREATE_SENT, this.readTime(), attemptId, postId, attemptId)) {
        throw new Error('This attempt is over.')
      }
    })
  }

  /**
   * The attempt whose media the post holds is saved as the one that made it, or else attemptId. Like
   * the two below, changes nothing once the post is settled or has a later attempt.
   */
  markPublished(postId: number, attemptId: number, post: RemotePost): void {
    SqlTransaction.run(this.database, () => {
      if (!this.change(SETTLE, 'published', null, null, null, postId, attemptId)) return
      const [delivery] = this.rows.list(postId)
      const madeBy = AttemptFinder.findByMedia(delivery, post.mediaIds ?? [])?.id ?? attemptId
      const publishedAt = post.createdAt ?? this.readTime()
      this.database.prepare(SAVE_PUBLISHED).run(post.id, post.url, publishedAt, madeBy, postId)
    })
  }

  markFailed(postId: number, attemptId: number, failure: string): void {
    SqlTransaction.run(this.database, () =>
      this.change(SETTLE, 'failed', failure, null, null, postId, attemptId),
    )
  }

  markUnknown(postId: number, attemptId: number, { reason, checkAfter }: Doubt): void {
    SqlTransaction.run(this.database, () =>
      this.change(SETTLE, 'unknown', null, reason, checkAfter, postId, attemptId),
    )
  }

  /** Every post still publishing becomes unknown. Returns the ID of every unknown post. */
  interruptAll(): number[] {
    return SqlTransaction.run(this.database, () => {
      this.database.prepare(INTERRUPT).run(INTERRUPTED)
      const rows = this.database.prepare(LIST_UNKNOWN).all() as { post_id: number }[]
      return rows.map(({ post_id }) => post_id)
    })
  }

  /** Whether the statement changed a row, which it has to return. */
  private change(sql: string, ...values: SqlValue[]): boolean {
    return Boolean(this.database.prepare(sql).get(...values))
  }

  private readTime(): string {
    return new Date(this.nowFn()).toISOString()
  }
}
