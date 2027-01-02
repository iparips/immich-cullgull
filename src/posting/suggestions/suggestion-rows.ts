import type { SqlDatabase } from '../store'
import type { Suggestion, TextOrigin, TextState } from './models/suggestion'

// A null post ID compares each row with itself, and so reads them all. A new post has no row of its
// own, but the texts typed for it have.
const LIST_SUGGESTIONS = `SELECT * FROM (
  SELECT post_id, run_id, state, failure, has_written, is_to_review, 0 AS is_new FROM suggestion
  UNION ALL SELECT DISTINCT post_id, 0, 'idle', NULL, 0, 0, 1 FROM suggested_text
  WHERE post_id NOT IN (SELECT post_id FROM suggestion)
) WHERE post_id = coalesce(?, post_id) ORDER BY post_id`
const LIST_TEXTS = `SELECT * FROM suggested_text
  WHERE post_id = coalesce(?, post_id) ORDER BY post_id, asset_id`

interface SuggestionRow {
  post_id: number
  run_id: number
  state: Suggestion['state']
  failure: string | null
  has_written: number
  is_to_review: number
  is_new: number
}

interface TextRow {
  post_id: number
  asset_id: string
  origin: TextOrigin
  is_awaited: number
  previous_origin: TextOrigin | null
  last_suggestion: string | null
}

/**
 * Reads who wrote the texts of each post, each table once.
 *
 * Externals:
 * - Posting database: reads
 */
export class SuggestionRows {
  constructor(private readonly database: SqlDatabase) {}

  /** Of one post, or of every post for null. */
  list(postId: number | null): Suggestion[] {
    const texts = Map.groupBy(this.read<TextRow>(LIST_TEXTS, postId), (row) => row.post_id)
    return this.read<SuggestionRow>(LIST_SUGGESTIONS, postId).map((row) =>
      SuggestionRows.buildSuggestion(row, texts.get(row.post_id)),
    )
  }

  private read<Row>(sql: string, postId: number | null): Row[] {
    return this.database.prepare(sql).all(postId) as Row[]
  }

  private static buildSuggestion(
    row: SuggestionRow,
    textRows: readonly TextRow[] = [],
  ): Suggestion {
    return {
      postId: row.post_id,
      isNew: row.is_new === 1,
      runId: row.run_id,
      state: row.state,
      failure: row.failure,
      hasWritten: row.has_written === 1,
      isToReview: row.is_to_review === 1,
      texts: textRows.map((text) => SuggestionRows.buildText(text)),
    }
  }

  private static buildText(row: TextRow): TextState {
    return {
      key: row.asset_id === '' ? null : row.asset_id,
      origin: row.origin,
      isAwaited: row.is_awaited === 1,
      canUndo: row.origin === 'suggested' && row.previous_origin !== null,
      lastSuggestion: row.last_suggestion,
    }
  }
}
