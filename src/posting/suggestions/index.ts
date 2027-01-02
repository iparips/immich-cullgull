/*
 * SuggestionRepository
 *   +--> SuggestionRows --> [Posting database]
 *   +--> store.SqlTransaction, [Posting database]
 * TextRepository
 *   +--> store.SqlTransaction, [Posting database]
 *   +--> groups.PostRepository --> [Posting database]
 */
export { SuggestionRepository } from './suggestion-repository'
export { TextRepository } from './text-repository'
