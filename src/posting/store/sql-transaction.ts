import type { SqlDatabase } from './sql-database'

/**
 * Runs a change to the database all or not at all.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class SqlTransaction {
  /** BEGIN IMMEDIATE, then COMMIT, or ROLLBACK and rethrow. */
  static run<T>(database: SqlDatabase, changeFn: () => T): T {
    database.exec('BEGIN IMMEDIATE')
    try {
      const value = changeFn()
      database.exec('COMMIT')
      return value
    } catch (error) {
      SqlTransaction.undo(database)
      throw error
    }
  }

  /** SQLite undoes some failures itself, such as a full disk, and then refuses a ROLLBACK. */
  private static undo(database: SqlDatabase): void {
    try {
      database.exec('ROLLBACK')
    } catch {
      // The error that undid the change is the one to report.
    }
  }
}
