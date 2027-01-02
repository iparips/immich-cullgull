import { type SqlDatabase, SqlTransaction } from '../store'
import type { Suggestion, TextKey } from './models/suggestion'
import { SuggestionRun } from './models/suggestion-run'
import { SuggestionRows } from './suggestion-rows'

const ADD_POST = 'INSERT INTO suggestion (post_id) VALUES (?) ON CONFLICT DO NOTHING'
const ADD_UNTOUCHED = `INSERT INTO suggested_text (post_id, asset_id, origin)
  VALUES (?, ?, 'untouched') ON CONFLICT DO NOTHING`
const ADD_AWAITED = `INSERT INTO suggested_text (post_id, asset_id, origin, is_awaited)
  VALUES (?, ?, 'untouched', 1) ON CONFLICT (post_id, asset_id) DO UPDATE SET is_awaited = 1`
const START_RUN = `UPDATE suggestion SET run_id = run_id + 1, state = 'writing', failure = NULL
  WHERE post_id = ? RETURNING run_id`
const REMEMBER_REVIEW = 'UPDATE suggestion SET was_to_review = is_to_review WHERE post_id = ?'
// A photo taken out before its turn then counts as new when it comes back.
const DELETE_UNWRITTEN = `DELETE FROM suggested_text WHERE post_id = ?
  AND is_awaited = 1 AND origin = 'untouched' AND last_suggestion IS NULL`
const STOP_AWAITING = 'UPDATE suggested_text SET is_awaited = 0 WHERE post_id = ?'
const FORGET_PREVIOUS = `UPDATE suggested_text SET previous_text = NULL, previous_origin = NULL
  WHERE post_id = ?`
const END_RUN = `UPDATE suggestion SET state = ?, failure = ?
  WHERE post_id = ? AND run_id = ? RETURNING post_id`
const FAIL_INTERRUPTED = `UPDATE suggestion SET state = 'failed', failure = ?
  WHERE state = 'writing' RETURNING post_id`

/**
 * Keeps what Mistral is to write for each post, and how far it is, in the database.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class SuggestionRepository {
  private readonly rows: SuggestionRows

  constructor(private readonly database: SqlDatabase) {
    this.rows = new SuggestionRows(database)
  }

  /** Null for a new post with no text typed. */
  find(postId: number): Suggestion | null {
    return this.rows.list(postId)[0] ?? null
  }

  /** Without the new posts that have no text typed. */
  listSuggestions(): Suggestion[] {
    return this.rows.list(null)
  }

  /** Keeps those without a row as untouched, and the post as no longer new. */
  markSeen(postId: number, keys: readonly TextKey[]): void {
    SqlTransaction.run(this.database, () => this.addTexts(ADD_UNTOUCHED, postId, keys))
  }

  /** Adds to what a run, or "Try again", writes. */
  addAwaited(postId: number, keys: readonly TextKey[]): void {
    SqlTransaction.run(this.database, () => this.addTexts(ADD_AWAITED, postId, keys))
  }

  /** Starts a run for those texts alone. What undo would bring back goes. */
  begin(postId: number, keys: readonly TextKey[]): SuggestionRun {
    return SqlTransaction.run(this.database, () => {
      this.stopAwaiting(postId)
      this.database.prepare(FORGET_PREVIOUS).run(postId)
      this.addTexts(ADD_AWAITED, postId, keys)
      this.database.prepare(REMEMBER_REVIEW).run(postId)
      return this.startRun(postId)
    })
  }

  /** Starts a run for what is still awaited, and keeps what undo would bring back. */
  beginAgain(postId: number): SuggestionRun {
    return SqlTransaction.run(this.database, () => this.startRun(postId))
  }

  /** Nothing is awaited any more. Does nothing for a run that is not the post's last. */
  finish({ postId, runId }: SuggestionRun): void {
    SqlTransaction.run(this.database, () => {
      const isLast = this.database.prepare(END_RUN).get('idle', null, postId, runId)
      if (isLast) this.stopAwaiting(postId)
    })
  }

  /** Keeps what is awaited. Does nothing for a run that is not the post's last. */
  fail({ postId, runId }: SuggestionRun, failure: string): void {
    SqlTransaction.run(this.database, () =>
      this.database.prepare(END_RUN).get('failed', failure, postId, runId),
    )
  }

  /** For each post a stop left writing. Returns how many there were. */
  failInterrupted(failure: string): number {
    return SqlTransaction.run(
      this.database,
      () => this.database.prepare(FAIL_INTERRUPTED).all(failure).length,
    )
  }

  private addTexts(sql: string, postId: number, keys: readonly TextKey[]): void {
    this.database.prepare(ADD_POST).run(postId)
    keys.forEach((key) => this.database.prepare(sql).run(postId, key ?? ''))
  }

  private startRun(postId: number): SuggestionRun {
    const row = this.database.prepare(START_RUN).get(postId) as { run_id: number }
    return new SuggestionRun(postId, row.run_id)
  }

  private stopAwaiting(postId: number): void {
    this.database.prepare(DELETE_UNWRITTEN).run(postId)
    this.database.prepare(STOP_AWAITING).run(postId)
  }
}
