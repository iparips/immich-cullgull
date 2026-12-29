import type { SqlDatabase } from './sql-database'

export class SqlTransaction {
  /** BEGIN IMMEDIATE, then COMMIT, or ROLLBACK and rethrow. */
  static run<T>(database: SqlDatabase, changeFn: () => T): T {
    database.exec('BEGIN IMMEDIATE')
    try {
      const value = changeFn()
      database.exec('COMMIT')
      return value
    } catch (error) {
      database.exec('ROLLBACK')
      throw error
    }
  }
}
