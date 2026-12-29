import type { SqlDatabase } from './sql-database'
import { SqlTransaction } from './sql-transaction'

const CREATE_APP = `CREATE TABLE app (
  server TEXT PRIMARY KEY, client_id TEXT NOT NULL, sealed_secret TEXT NOT NULL,
  was_accepted INTEGER NOT NULL
)`

const CREATE_ACCOUNT = `CREATE TABLE account (
  platform TEXT PRIMARY KEY, server TEXT NOT NULL, account_id TEXT NOT NULL,
  username TEXT NOT NULL, sealed_token TEXT NOT NULL, expires_at TEXT NOT NULL,
  max_characters INTEGER NOT NULL, max_photos INTEGER NOT NULL,
  max_photo_bytes INTEGER NOT NULL, max_alt_characters INTEGER NOT NULL
)`

/** A released migration never changes: a later one alters what it made. */
const MIGRATIONS: readonly (readonly string[])[] = [[CREATE_APP, CREATE_ACCOUNT]]

export class PostingSchema {
  /** Runs each migration that PRAGMA user_version has not counted. */
  static migrate(database: SqlDatabase): void {
    // The faster write-ahead log needs shared memory, which Docker's mounted folders do not promise.
    database.exec('PRAGMA journal_mode = DELETE')
    database.exec('PRAGMA synchronous = FULL')
    const doneCount = PostingSchema.readVersion(database)
    MIGRATIONS.slice(doneCount).forEach((statements, index) =>
      PostingSchema.runMigration(database, statements, doneCount + index + 1),
    )
  }

  private static runMigration(
    database: SqlDatabase,
    statements: readonly string[],
    version: number,
  ): void {
    SqlTransaction.run(database, () => {
      statements.forEach((statement) => database.exec(statement))
      database.exec(`PRAGMA user_version = ${version}`)
    })
  }

  private static readVersion(database: SqlDatabase): number {
    const row = database.prepare('PRAGMA user_version').get() as { user_version: number }
    return row.user_version
  }
}
