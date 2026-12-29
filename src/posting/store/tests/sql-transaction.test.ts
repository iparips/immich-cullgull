// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { openEmptyDatabase } from '../../testUtils/open-test-database'
import type { SqlDatabase } from '../sql-database'
import { SqlTransaction } from '../sql-transaction'

describe('SqlTransaction', () => {
  describe('run', () => {
    let database: SqlDatabase
    const readNames = () =>
      database
        .prepare('SELECT name FROM thing')
        .all()
        .map((row) => ({ ...(row as object) }))

    beforeEach(() => {
      database = openEmptyDatabase()
      database.exec('CREATE TABLE thing (name TEXT)')
    })

    it('keeps the writes and returns the value when the change succeeds', () => {
      const value = SqlTransaction.run(database, () => {
        database.exec("INSERT INTO thing VALUES ('tram')")
        return 'done'
      })

      expect(value).toBe('done')
      expect(readNames()).toEqual([{ name: 'tram' }])
    })

    it('undoes the write and throws the same error when the change throws', () => {
      const error = new Error('No')
      const change = () =>
        SqlTransaction.run(database, () => {
          database.exec("INSERT INTO thing VALUES ('tram')")
          throw error
        })

      expect(change).toThrow(error)
      expect(readNames()).toEqual([])
    })

    it('throws the error of the change when SQLite has already undone it', () => {
      database.exec(
        "CREATE UNIQUE INDEX one_name ON thing (name); INSERT INTO thing VALUES ('tram')",
      )
      const change = () =>
        SqlTransaction.run(database, () =>
          database.exec("INSERT OR ROLLBACK INTO thing VALUES ('tram')"),
        )

      expect(change).toThrow('UNIQUE constraint failed')
    })
  })
})
