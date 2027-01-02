// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { openEmptyDatabase, openTestDatabase } from '../../testUtils/open-test-database'
import { PostingSchema } from '../posting-schema'
import { SIXTH_MIGRATION } from '../sixth-migration'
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

const VERSION_5 = `${VERSION_4}
CREATE TABLE delivery (
  post_id INTEGER NOT NULL REFERENCES post(id), platform TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('publishing', 'published', 'failed', 'unknown')),
  idempotency_key TEXT NOT NULL,
  failure TEXT,
  doubt TEXT, check_after TEXT,
  remote_id TEXT, link TEXT, published_at TEXT, published_attempt_id INTEGER,
  PRIMARY KEY (post_id, platform)
);
CREATE TABLE attempt (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id INTEGER NOT NULL, platform TEXT NOT NULL,
  server TEXT NOT NULL, account_id TEXT NOT NULL, username TEXT NOT NULL,
  caption TEXT NOT NULL, photo_count INTEGER NOT NULL,
  started_at TEXT NOT NULL, create_sent_at TEXT,
  FOREIGN KEY (post_id, platform) REFERENCES delivery (post_id, platform)
);
CREATE TABLE upload (
  attempt_id INTEGER NOT NULL REFERENCES attempt(id), position INTEGER NOT NULL,
  asset_id TEXT NOT NULL, is_edited INTEGER NOT NULL, alt_text TEXT NOT NULL,
  media_id TEXT NOT NULL, uploaded_at TEXT NOT NULL,
  PRIMARY KEY (attempt_id, position)
);
PRAGMA user_version = 5;`

// As version 6 was released, with a suggestion and a failed attempt in it.
const VERSION_6 = `${VERSION_5}
${SIXTH_MIGRATION.join(';\n')};
INSERT INTO suggestion (post_id, run_id) VALUES (1, 3) ON CONFLICT DO UPDATE SET run_id = 3;
INSERT INTO delivery (post_id, platform, state, idempotency_key, failure)
  VALUES (1, 'pixelfed', 'failed', 'key-1', 'No');
INSERT INTO attempt (
  post_id, platform, server, account_id, username, caption, photo_count, started_at
) VALUES (1, 'pixelfed', 'https://pixelfed.example', '1', 'ada', 'Trams at night', 1,
  '2027-01-02T10:00:00.000Z');
PRAGMA user_version = 6;`

const TABLES = [
  'account',
  'album_choice',
  'album_photo',
  'app',
  'attempt',
  'delivery',
  'photo',
  'post',
  'posting_times',
  'queue_entry',
  'queue_removal',
  'queue_state',
  'setting',
  'suggested_text',
  'suggestion',
  'turn',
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
      expect(readVersion(database)).toBe(7)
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
      expect(readVersion(database)).toBe(7)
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

    describe('when the database is at version 5', () => {
      const readRows = (database: SqlDatabase, sql: string) =>
        database
          .prepare(sql)
          .all()
          .map((row) => Object.values(row as object) as unknown[])
      const migrateWith = (caption: string, altText: string) => {
        const database = openEmptyDatabase()
        database.exec(VERSION_5)
        database.prepare('UPDATE post SET caption = ?').run(caption)
        database
          .prepare("INSERT INTO photo VALUES (1, 'a', 1, 'a.jpg', 0, 'v1', '{}', '[]', ?, NULL)")
          .run(altText)
        PostingSchema.migrate(database)
        return {
          texts: readRows(database, 'SELECT asset_id, origin FROM suggested_text'),
          posts: readRows(database, 'SELECT post_id, state FROM suggestion'),
        }
      }

      it('marks a caption as typed, and its post as not new', () => {
        expect(migrateWith('Trams at night', '')).toEqual({
          texts: [['', 'typed']],
          posts: [[1, 'idle']],
        })
      })

      it('marks an alt text as typed, and its post as not new', () => {
        expect(migrateWith('', 'A tram')).toEqual({ texts: [['a', 'typed']], posts: [[1, 'idle']] })
      })

      it('keeps a post with no text as new', () => {
        expect(migrateWith('', '')).toEqual({ texts: [], posts: [] })
      })
    })

    it('adds the tables of the Queue, and keeps a suggestion, and an attempt with no posting time and no fault, when the database is at version 6', () => {
      const database = openEmptyDatabase()
      database.exec(VERSION_6)

      PostingSchema.migrate(database)

      expect(readTables(database)).toEqual(TABLES)
      const row = database
        .prepare(
          'SELECT run_id, delivery.state, delivery.failure, fault, caption, scheduled_for FROM delivery JOIN attempt USING (post_id) JOIN suggestion USING (post_id)',
        )
        .get() as object
      expect({ ...row }).toEqual({
        run_id: 3,
        state: 'failed',
        failure: 'No',
        fault: null,
        caption: 'Trams at night',
        scheduled_for: null,
      })
    })

    it('leaves the version and the tables as they were when a migration fails half-way', () => {
      const database = openEmptyDatabase()

      expect(() => PostingSchema.migrate(throwOnAccountTable(database))).toThrow('Disk full')

      expect(readTables(database)).toEqual([])
      expect(readVersion(database)).toBe(0)
    })
  })
})
