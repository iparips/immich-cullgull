import type { PostRepository } from '../groups'
import { type SqlDatabase, SqlTransaction } from '../store'
import type { TextKey, TextOrigin } from './models/suggestion'

// An empty asset ID stands for the caption.
const FIND_TEXT = `SELECT caption AS text FROM post WHERE id = ?1 AND ?2 = ''
  UNION ALL SELECT alt_text FROM photo WHERE post_id = ?1 AND asset_id = ?2`
const SAVE_BY_USER = `INSERT INTO suggested_text (post_id, asset_id, origin) VALUES (?, ?, ?)
  ON CONFLICT (post_id, asset_id) DO UPDATE SET origin = excluded.origin, is_awaited = 0`
const IS_SUGGESTED = `SELECT 1 FROM suggested_text
  WHERE post_id = ? AND asset_id = ? AND origin = 'suggested'`
const SETTLE_FAILED = `UPDATE suggestion SET state = 'idle', failure = NULL
  WHERE post_id = ?1 AND state = 'failed'
  AND NOT EXISTS (SELECT 1 FROM suggested_text WHERE post_id = ?1 AND is_awaited = 1)`
const SAVE_SUGGESTED = `UPDATE suggested_text SET previous_text = ?, previous_origin = origin,
  last_suggestion = ?, origin = 'suggested', is_awaited = 0 WHERE post_id = ? AND asset_id = ?`
const ASK_FOR_REVIEW = `UPDATE suggestion SET has_written = 1, is_to_review = 1 WHERE post_id = ?`
const IS_WRITING = `SELECT 1 FROM suggestion WHERE post_id = ? AND state = 'writing'`
// Each text that the last run wrote has a previous origin, whoever changed it since.
const LIST_WRITTEN = `SELECT asset_id, origin, previous_text FROM suggested_text
  WHERE post_id = ? AND previous_origin IS NOT NULL`
const PUT_BACK_ORIGINS = `UPDATE suggested_text
  SET origin = previous_origin, previous_text = NULL, previous_origin = NULL
  WHERE post_id = ? AND origin = 'suggested' AND previous_origin IS NOT NULL`
const PUT_BACK_REVIEW = 'UPDATE suggestion SET is_to_review = was_to_review WHERE post_id = ?'
const MARK_REVIEWED = `UPDATE suggested_text SET
  origin = CASE origin WHEN 'suggested' THEN 'reviewed' ELSE origin END,
  is_awaited = 0, previous_text = NULL, previous_origin = NULL WHERE post_id = ?`
const END_REVIEW = `UPDATE suggestion SET run_id = run_id + 1, state = 'idle', failure = NULL,
  is_to_review = 0, was_to_review = 0 WHERE post_id = ?`

interface WrittenRow {
  asset_id: string
  origin: TextOrigin
  previous_text: string
}

/**
 * Keeps each caption and alt text together with who wrote it, in the database.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class TextRepository {
  constructor(
    private readonly database: SqlDatabase,
    private readonly posts: PostRepository,
  ) {}

  /** Throws PostingRefusal as PostRepository.saveCaption and saveAltText do. */
  saveTyped(postId: number, key: TextKey, text: string): void {
    SqlTransaction.run(this.database, () => this.saveByUser(postId, key, text, 'typed'))
  }

  /** As saveTyped, but blank text over a suggestion, which the page may not have shown, is untouched. */
  saveConfirmed(postId: number, key: TextKey, text: string): void {
    SqlTransaction.run(this.database, () => {
      const isUnseen = text.trim() === '' && this.has(IS_SUGGESTED, postId, key ?? '')
      this.saveByUser(postId, key, text, isUnseen ? 'untouched' : 'typed')
    })
  }

  /** The caller has checked that the text is still awaited. */
  saveSuggested(postId: number, key: TextKey, text: string): void {
    SqlTransaction.run(this.database, () => {
      const previousText = this.findText(postId, key)
      this.saveText(postId, key, text)
      this.database.prepare(SAVE_SUGGESTED).run(previousText, text, postId, key ?? '')
      this.database.prepare(ASK_FOR_REVIEW).run(postId)
    })
  }

  /**
   * Brings back what the last run replaced, where the user changed nothing since. Does nothing while
   * the post is being written.
   */
  undo(postId: number): void {
    SqlTransaction.run(this.database, () => {
      if (this.has(IS_WRITING, postId)) return
      const written = this.database.prepare(LIST_WRITTEN).all(postId) as WrittenRow[]
      const unchanged = written.filter(({ origin }) => origin === 'suggested')
      unchanged.forEach((row) => this.saveText(postId, row.asset_id || null, row.previous_text))
      this.database.prepare(PUT_BACK_ORIGINS).run(postId)
      if (unchanged.length === written.length) this.database.prepare(PUT_BACK_REVIEW).run(postId)
    })
  }

  /** Ends the review and any run. Does nothing for a new post. */
  endReview(postId: number): void {
    SqlTransaction.run(this.database, () => {
      this.database.prepare(MARK_REVIEWED).run(postId)
      this.database.prepare(END_REVIEW).run(postId)
    })
  }

  private saveByUser(postId: number, key: TextKey, text: string, origin: TextOrigin): void {
    if (this.findText(postId, key) === text) return
    this.saveText(postId, key, text)
    this.database.prepare(SAVE_BY_USER).run(postId, key ?? '', origin)
    this.database.prepare(SETTLE_FAILED).run(postId)
  }

  /** Null when the post has no such text. */
  private findText(postId: number, key: TextKey): string | null {
    const row = this.database.prepare(FIND_TEXT).get(postId, key ?? '')
    return (row as { text: string } | null | undefined)?.text ?? null
  }

  private saveText(postId: number, key: TextKey, text: string): void {
    if (key === null) this.posts.saveCaption(postId, text)
    else this.posts.saveAltText(postId, key, text)
  }

  private has(sql: string, ...values: (number | string)[]): boolean {
    return Boolean(this.database.prepare(sql).get(...values))
  }
}
