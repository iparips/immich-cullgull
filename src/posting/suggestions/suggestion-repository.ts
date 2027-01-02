import type { SqlDatabase } from '../store'
import type { Suggestion } from './models/suggestion'
import { SuggestionRows } from './suggestion-rows'

/**
 * Keeps what Mistral is to write for each post, and how far it is, in the database.
 *
 * Externals:
 * - Posting database: reads
 */
export class SuggestionRepository {
  private readonly rows: SuggestionRows

  constructor(database: SqlDatabase) {
    this.rows = new SuggestionRows(database)
  }

  /** Without the new posts: those never opened, and nothing asked. */
  listSuggestions(): Suggestion[] {
    return this.rows.list(null)
  }
}
