import { QUEUE_TABLES } from './queue-tables'
import { SIXTH_MIGRATION } from './sixth-migration'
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

const CREATE_ALBUM_CHOICE = `CREATE TABLE album_choice (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  album_id TEXT NOT NULL, album_name TEXT NOT NULL, read_at TEXT NOT NULL,
  stray_tags TEXT NOT NULL
)`

const CREATE_POST = `CREATE TABLE post (
  id INTEGER PRIMARY KEY,
  tag_name TEXT NOT NULL UNIQUE, tag_id TEXT UNIQUE, caption TEXT NOT NULL DEFAULT '',
  video_count INTEGER NOT NULL DEFAULT 0 -- in the album at the last refresh
)`

const CREATE_PHOTO = `CREATE TABLE photo (
  post_id INTEGER NOT NULL REFERENCES post(id), asset_id TEXT NOT NULL,
  position INTEGER, -- from 1, or NULL when the last refresh did not find it in the group
  file_name TEXT NOT NULL, is_edited INTEGER NOT NULL,
  picture_version TEXT NOT NULL, camera TEXT NOT NULL, other_tags TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '', PRIMARY KEY (post_id, asset_id)
)`

// Null until the user saves an order. A photo that joins the group later has none, and goes last.
const ADD_CHOSEN_POSITION = 'ALTER TABLE photo ADD COLUMN chosen_position INTEGER'

// Null for a group made in Immich, or with no title typed.
const ADD_TITLE = 'ALTER TABLE post ADD COLUMN title TEXT'

const CREATE_ALBUM_PHOTO = `CREATE TABLE album_photo (
  asset_id TEXT PRIMARY KEY,
  position INTEGER NOT NULL, -- from 1, oldest first
  photo TEXT NOT NULL -- Photo, as JSON
)`

const CREATE_DELIVERY = `CREATE TABLE delivery (
  post_id INTEGER NOT NULL REFERENCES post(id), platform TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('publishing', 'published', 'failed', 'unknown')),
  idempotency_key TEXT NOT NULL, -- made once, and never changed
  failure TEXT, -- only while failed
  doubt TEXT, check_after TEXT, -- only while unknown
  remote_id TEXT, link TEXT, published_at TEXT, published_attempt_id INTEGER,
  PRIMARY KEY (post_id, platform)
)`

const CREATE_ATTEMPT = `CREATE TABLE attempt (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id INTEGER NOT NULL, platform TEXT NOT NULL,
  server TEXT NOT NULL, account_id TEXT NOT NULL, username TEXT NOT NULL,
  caption TEXT NOT NULL, photo_count INTEGER NOT NULL,
  started_at TEXT NOT NULL, create_sent_at TEXT,
  FOREIGN KEY (post_id, platform) REFERENCES delivery (post_id, platform)
)`

const CREATE_UPLOAD = `CREATE TABLE upload (
  attempt_id INTEGER NOT NULL REFERENCES attempt(id), position INTEGER NOT NULL,
  asset_id TEXT NOT NULL, is_edited INTEGER NOT NULL, alt_text TEXT NOT NULL,
  media_id TEXT NOT NULL, uploaded_at TEXT NOT NULL,
  PRIMARY KEY (attempt_id, position)
)`

/** A released migration never changes: a later one alters what it made. */
const MIGRATIONS: readonly (readonly string[])[] = [
  [CREATE_APP, CREATE_ACCOUNT],
  [CREATE_ALBUM_CHOICE, CREATE_POST, CREATE_PHOTO],
  [ADD_CHOSEN_POSITION],
  [ADD_TITLE, CREATE_ALBUM_PHOTO],
  [CREATE_DELIVERY, CREATE_ATTEMPT, CREATE_UPLOAD],
  SIXTH_MIGRATION,
  QUEUE_TABLES,
]

/**
 * Brings the database up to the newest version of its tables.
 *
 * Externals:
 * - Posting database: reads, writes
 */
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
