import type { SqlDatabase } from '../store'
import type { Attempt } from './models/attempt'
import type { Delivery } from './models/delivery'
import type { DeliveryState } from './models/delivery-state'
import type { Fault } from './models/fault'
import type { Upload } from './models/upload'

// A null post ID compares each row with itself, and so reads them all.
const LIST_DELIVERIES = `SELECT * FROM delivery
  WHERE platform = ? AND post_id = coalesce(?, post_id) ORDER BY post_id`
const LIST_ATTEMPTS = `SELECT * FROM attempt
  WHERE platform = ? AND post_id = coalesce(?, post_id) ORDER BY id`
const LIST_UPLOADS = `SELECT upload.* FROM upload JOIN attempt ON attempt.id = upload.attempt_id
  WHERE attempt.platform = ? AND attempt.post_id = coalesce(?, attempt.post_id)
  ORDER BY upload.position`

interface DeliveryRow {
  post_id: number
  state: DeliveryState
  idempotency_key: string
  failure: string | null
  fault: Fault | null
  doubt: string | null
  check_after: string | null
  link: string | null
  published_at: string | null
  published_attempt_id: number | null
}

interface AttemptRow {
  id: number
  post_id: number
  server: string
  account_id: string
  username: string
  caption: string
  photo_count: number
  scheduled_for: string | null
  started_at: string
  create_sent_at: string | null
}

interface UploadRow {
  attempt_id: number
  position: number
  asset_id: string
  is_edited: number
  alt_text: string
  media_id: string
  uploaded_at: string
}

/**
 * Reads deliveries with their attempts and uploads, each table once.
 *
 * Externals:
 * - Posting database: reads
 */
export class DeliveryRows {
  constructor(
    private readonly database: SqlDatabase,
    private readonly platform: string,
  ) {}

  /** Of one post, or of every post for null. */
  list(postId: number | null): Delivery[] {
    const uploads = Map.groupBy(this.read<UploadRow>(LIST_UPLOADS, postId), (row) => row.attempt_id)
    const attempts = Map.groupBy(this.read<AttemptRow>(LIST_ATTEMPTS, postId), (row) => row.post_id)
    return this.read<DeliveryRow>(LIST_DELIVERIES, postId).map((row) => {
      const attemptRows = attempts.get(row.post_id) ?? []
      return DeliveryRows.buildDelivery(
        row,
        attemptRows.map((attempt) => DeliveryRows.buildAttempt(attempt, uploads.get(attempt.id))),
      )
    })
  }

  private read<Row>(sql: string, postId: number | null): Row[] {
    return this.database.prepare(sql).all(this.platform, postId) as Row[]
  }

  private static buildDelivery(row: DeliveryRow, attempts: readonly Attempt[]): Delivery {
    const { link, published_at: at, published_attempt_id: attemptId } = row
    const isPublished = link !== null && at !== null && attemptId !== null
    return {
      postId: row.post_id,
      state: row.state,
      idempotencyKey: row.idempotency_key,
      failure: row.failure,
      fault: row.fault,
      doubt: row.doubt === null ? null : { reason: row.doubt, checkAfter: row.check_after },
      attempts,
      published: isPublished ? { link, at, attemptId } : null,
    }
  }

  private static buildAttempt(row: AttemptRow, uploadRows: readonly UploadRow[] = []): Attempt {
    return {
      id: row.id,
      account: { server: row.server, id: row.account_id, username: row.username },
      caption: row.caption,
      photoCount: row.photo_count,
      scheduledFor: row.scheduled_for,
      startedAt: row.started_at,
      createSentAt: row.create_sent_at,
      uploads: uploadRows.map((upload) => DeliveryRows.buildUpload(upload)),
    }
  }

  private static buildUpload(row: UploadRow): Upload {
    return {
      position: row.position,
      assetId: row.asset_id,
      isEdited: row.is_edited === 1,
      altText: row.alt_text,
      mediaId: row.media_id,
      uploadedAt: row.uploaded_at,
    }
  }
}
