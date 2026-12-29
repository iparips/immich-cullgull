import { DatabaseSync } from 'node:sqlite'
import { PostingSchema, type SqlDatabase } from '../store'

/** In memory, and with no tables. */
export function openEmptyDatabase(): SqlDatabase {
  return new DatabaseSync(':memory:')
}

/** In memory, with every migration run. */
export function openTestDatabase(): SqlDatabase {
  const database = openEmptyDatabase()
  PostingSchema.migrate(database)
  return database
}
