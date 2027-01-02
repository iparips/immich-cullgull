// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { openEmptyDatabase, openTestDatabase } from '../../testUtils/open-test-database'
import { PostingSchema } from '../posting-schema'
import type { SqlDatabase } from '../sql-database'

// As version 1 was released, with an account in it.
const VERSION_1 = `
CREATE TABLE app (
  server TEXT PRIMARY KEY, client_id TEXT NOT NULL, sealed_secret TEXT NOT NULL,
  was_accepted INTEGER NOT NULL
);
CREATE TABLE account (
  platform TEXT PRIMARY KEY, server TEXT NOT NULL, account_id TEXT NOT NULL,
  username TEXT NOT NULL, sealed_token TEXT NOT NULL, expires_at TEXT NOT NULL,
  max_characters INTEGER NOT NULL, max_photos INTEGER NOT NULL,
  max_photo_bytes INTEGER NOT NULL, max_alt_characters INTEGER NOT NULL
);
INSERT INTO account VALUES ('pixelfed', 'https://pixelfed.example', '1', 'ada', 'sealed',
  '2027-01-01T00:00:00.000Z', 500, 4, 1000, 100);
PRAGMA user_version = 1;`

const VERSION_3 = `${VERSION_1}
CREATE TABLE album_choice (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  album_id TEXT NOT NULL, album_name TEXT NOT NULL, read_at TEXT NOT NULL,
  stray_tags TEXT NOT NULL
);
CREATE TABLE post (
  id INTEGER PRIMARY KEY,
  tag_name TEXT NOT NULL UNIQUE, tag_id TEXT UNIQUE, caption TEXT NOT NULL DEFAULT '',
  video_count INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE photo (
  post_id INTEGER NOT NULL REFERENCES post(id), asset_id TEXT NOT NULL,
  position INTEGER,
  file_name TEXT NOT NULL, is_edited INTEGER NOT NULL,
  picture_version TEXT NOT NULL, camera TEXT NOT NULL, other_tags TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '', chosen_position INTEGER, PRIMARY KEY (post_id, asset_id)
);
INSERT INTO post (tag_name, caption) VALUES ('cullgull/2026-12/trams', 'Trams at night');
PRAGMA user_version = 3;`

const VERSION_4 = `${VERSION_3}
ALTER TABLE post ADD COLUMN title TEXT;
CREATE TABLE album_photo (
  asset_id TEXT PRIMARY KEY,
  position INTEGER NOT NULL,
  photo TEXT NOT NULL
);
PRAGMA user_version = 4;`

const TABLES = [
  'account',
  'album_choice',
  'album_photo',
  'app',
  'attempt',
  'delivery',
  'photo',
  'post',
  'upload',
]

const readTables = (database: SqlDatabase) =>
  database
    .prepare(
      "SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
    )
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

      expect(readTables(database)).toEqual(TABLES)
      expect(readVersion(database)).toBe(5)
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

    it('adds the later tables and keeps the account when the database is at version 1', () => {
      const database = openEmptyDatabase()
      database.exec(VERSION_1)

      PostingSchema.migrate(database)

      expect(readTables(database)).toEqual(TABLES)
      expect(readVersion(database)).toBe(5)
      const row = database.prepare('SELECT username FROM account').get() as { username: string }
      expect(row.username).toBe('ada')
    })

    it('keeps a post and its caption, with no title, when the database is at version 3', () => {
      const database = openEmptyDatabase()
      database.exec(VERSION_3)

      PostingSchema.migrate(database)

      const row = database.prepare('SELECT tag_name, caption, title FROM post').get() as object
      expect({ ...row }).toEqual({
        tag_name: 'cullgull/2026-12/trams',
        caption: 'Trams at night',
        title: null,
      })
    })

    it('adds the tables of deliveries, and keeps a post, when the database is at version 4', () => {
      const database = openEmptyDatabase()
      database.exec(VERSION_4)

      PostingSchema.migrate(database)

      expect(readTables(database)).toEqual(TABLES)
      const row = database.prepare('SELECT tag_name, caption FROM post').get() as object
      expect({ ...row }).toEqual({ tag_name: 'cullgull/2026-12/trams', caption: 'Trams at night' })
    })

    it('leaves the version and the tables as they were when a migration fails half-way', () => {
      const database = openEmptyDatabase()

      expect(() => PostingSchema.migrate(throwOnAccountTable(database))).toThrow('Disk full')

      expect(readTables(database)).toEqual([])
      expect(readVersion(database)).toBe(0)
    })
  })
})
