import { PostingRefusal } from '../models/posting-refusal'
import type { RemotePost } from '../pixelfed/posts/models/remote-post'
import { type SqlDatabase, SqlTransaction, type SqlValue } from '../store'
import { AttemptFinder } from './attempt-finder'
import { DeliveryRows } from './delivery-rows'
import {
  ADD_ATTEMPT,
  ADD_UPLOAD,
  BEGIN,
  INTERRUPT,
  LIST_UNKNOWN,
  MARK_CREATE_SENT,
  SAVE_PUBLISHED,
  SETTLE,
  PLATFORM,
} from './delivery-statements'
import type { AttemptAccount } from './models/attempt-account'
import type { Delivery } from './models/delivery'
import type { Doubt } from './models/doubt'
import type { Fault } from './models/fault'
import type { NewAttempt } from './models/new-attempt'
import type { NewUpload } from './models/upload'

const INTERRUPTED = 'Cullgull stopped while publishing.'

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

  /** The post whose last attempt serves that posting time. One that has not failed comes first, then the latest attempt. */
  findByPostingTime(scheduledFor: string): Delivery | null {
    return AttemptFinder.findByPostingTime(this.listDeliveries(), scheduledFor)
  }

  /**
   * Throws PostingRefusal unless the post has no state or has failed, and when another post that
   * has not failed served the same posting time last.
   */
  begin(postId: number, account: AttemptAccount, attempt: NewAttempt): Delivery {
    const { server, id, username } = account
    const { caption, photoCount, scheduledFor } = attempt
    SqlTransaction.run(this.database, () => {
      if (this.isServedByOther(postId, scheduledFor)) throw PostingRefusal.locked()
      if (!this.change(BEGIN, postId, crypto.randomUUID())) throw PostingRefusal.locked()
      this.database
        .prepare(ADD_ATTEMPT)
        .run(postId, server, id, username, caption, photoCount, scheduledFor, this.readTime())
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
      if (!this.change(SETTLE, 'published', null, null, null, null, postId, attemptId)) return
      const [delivery] = this.rows.list(postId)
      const madeBy = AttemptFinder.findByMedia(delivery, post.mediaIds ?? [])?.id ?? attemptId
      const publishedAt = post.createdAt ?? this.readTime()
      this.database.prepare(SAVE_PUBLISHED).run(post.id, post.url, publishedAt, madeBy, postId)
    })
  }

  markFailed(postId: number, attemptId: number, failure: string, fault: Fault | null = null): void {
    SqlTransaction.run(this.database, () =>
      this.change(SETTLE, 'failed', failure, fault, null, null, postId, attemptId),
    )
  }

  markUnknown(postId: number, attemptId: number, { reason, checkAfter }: Doubt): void {
    SqlTransaction.run(this.database, () =>
      this.change(SETTLE, 'unknown', null, null, reason, checkAfter, postId, attemptId),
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

  private isServedByOther(postId: number, scheduledFor: string | null): boolean {
    const served = scheduledFor === null ? null : this.findByPostingTime(scheduledFor)
    return served !== null && served.postId !== postId && served.state !== 'failed'
  }

  /** Whether the statement changed a row, which it has to return. */
  private change(sql: string, ...values: SqlValue[]): boolean {
    return Boolean(this.database.prepare(sql).get(...values))
  }

  private readTime(): string {
    return new Date(this.nowFn()).toISOString()
  }
}
