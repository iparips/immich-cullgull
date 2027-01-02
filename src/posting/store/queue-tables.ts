const CREATE_POSTING_TIMES = `CREATE TABLE posting_times (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  weekdays TEXT NOT NULL, -- as JSON, 0 for Sunday
  clock_time TEXT NOT NULL, time_zone TEXT NOT NULL
)`

const CREATE_QUEUE_ENTRY = `CREATE TABLE queue_entry (
  post_id INTEGER PRIMARY KEY REFERENCES post(id),
  position INTEGER NOT NULL,
  approved_photos TEXT NOT NULL, -- picture versions by asset ID, as JSON
  last_attempt_id INTEGER, -- at the approval
  edited_at TEXT -- null until the text or the order changes after the approval
)`

const CREATE_QUEUE_REMOVAL = `CREATE TABLE queue_removal (
  post_id INTEGER PRIMARY KEY REFERENCES post(id),
  reason TEXT NOT NULL, removed_at TEXT NOT NULL
)`

const CREATE_QUEUE_STATE = `CREATE TABLE queue_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  paused_by TEXT, -- null while it runs
  count_from TEXT, account_server TEXT, account_id TEXT
)`

// The latest turn alone.
const CREATE_TURN = `CREATE TABLE turn (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  due_at TEXT NOT NULL, opened_at TEXT NOT NULL,
  first_try_at TEXT, next_try_at TEXT, waits_for TEXT,
  trouble TEXT, trouble_since TEXT,
  outcome TEXT, -- null while it is open
  post_id INTEGER, ended_at TEXT
)`

// The posting time it serves. Null for "Publish now".
const ADD_SCHEDULED_FOR = 'ALTER TABLE attempt ADD COLUMN scheduled_for TEXT'

// Null unless failed, and for a failure from before this column.
const ADD_FAULT = 'ALTER TABLE delivery ADD COLUMN fault TEXT'

/** What the Queue and its schedule keep: the statements of one migration. */
export const QUEUE_TABLES: readonly string[] = [
  CREATE_POSTING_TIMES,
  CREATE_QUEUE_ENTRY,
  CREATE_QUEUE_REMOVAL,
  CREATE_QUEUE_STATE,
  CREATE_TURN,
  ADD_SCHEDULED_FOR,
  ADD_FAULT,
]
