// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { openEmptyDatabase, openTestDatabase } from '../../testUtils/open-test-database'
import { PostingSchema } from '../posting-schema'
import type { SqlDatabase } from '../sql-database'

const readTables = (database: SqlDatabase) =>
  database
    .prepare("SELECT name FROM sqlite_schema WHERE type = 'table' ORDER BY name")
    .all()
    .map((row) => (row as { name: string }).name)

const readVersion = (database: SqlDatabase) =>
  (database.prepare('PRAGMA user_version').get() as { user_version: number }).user_version

function throwOnAccountTable(database: SqlDatabase): SqlDatabase {
  return {
    prepare: (sql) => database.prepare(sql),
    exec: (sql) => {
      if (sql.startsWith('CREATE TABLE account')) throw new Error('Disk full')
      return database.exec(sql)
    },
  }
}

describe('PostingSchema', () => {
  describe('migrate', () => {
    it('creates the tables and counts the migrations when the database is empty', () => {
      const database = openEmptyDatabase()

      PostingSchema.migrate(database)

      expect(readTables(database)).toEqual(['account', 'app'])
      expect(readVersion(database)).toBe(1)
    })

    it('keeps the account when the database was migrated before', () => {
      const database = openTestDatabase()
      database.exec(
        "INSERT INTO account VALUES ('pixelfed', 'https://pixelfed.example', '1', 'ada', 'sealed', '2027-01-01T00:00:00.000Z', 500, 4, 1000, 100)",
      )

      PostingSchema.migrate(database)

      const row = database.prepare('SELECT username FROM account').get() as { username: string }
      expect(row.username).toBe('ada')
    })

    it('leaves the version and the tables as they were when a migration fails half-way', () => {
      const database = openEmptyDatabase()

      expect(() => PostingSchema.migrate(throwOnAccountTable(database))).toThrow('Disk full')

      expect(readTables(database)).toEqual([])
      expect(readVersion(database)).toBe(0)
    })
  })
})
