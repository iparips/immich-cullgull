const CREATE_SETTING = 'CREATE TABLE setting (name TEXT PRIMARY KEY, value TEXT NOT NULL)'

const CREATE_SUGGESTION = `CREATE TABLE suggestion (
  post_id INTEGER PRIMARY KEY REFERENCES post(id),
  run_id INTEGER NOT NULL DEFAULT 0, -- counts up, so that the answer of an older run is known
  state TEXT NOT NULL DEFAULT 'idle' CHECK (state IN ('idle', 'writing', 'failed')),
  failure TEXT, -- only while failed
  has_written INTEGER NOT NULL DEFAULT 0,
  is_to_review INTEGER NOT NULL DEFAULT 0,
  was_to_review INTEGER NOT NULL DEFAULT 0 -- before the last run, for undo
)`

const CREATE_SUGGESTED_TEXT = `CREATE TABLE suggested_text (
  post_id INTEGER NOT NULL REFERENCES post(id),
  asset_id TEXT NOT NULL, -- empty for the caption
  origin TEXT NOT NULL CHECK (origin IN ('untouched', 'suggested', 'reviewed', 'typed')),
  is_awaited INTEGER NOT NULL DEFAULT 0,
  previous_text TEXT, previous_origin TEXT, -- before the last run, or NULL with nothing to undo
  last_suggestion TEXT, -- what Mistral wrote last, whatever became of it
  PRIMARY KEY (post_id, asset_id)
)`

const MARK_CAPTIONS_TYPED = `INSERT INTO suggested_text (post_id, asset_id, origin)
  SELECT id, '', 'typed' FROM post WHERE caption <> ''`
const MARK_ALT_TEXTS_TYPED = `INSERT INTO suggested_text (post_id, asset_id, origin)
  SELECT post_id, asset_id, 'typed' FROM photo WHERE alt_text <> ''`
// A post with no row here is new, and gets its text when it is opened.
const MARK_POSTS_SEEN = `INSERT INTO suggestion (post_id)
  SELECT DISTINCT post_id FROM suggested_text`

/** Settings, and who wrote each text. Every text from before it counts as typed. */
export const SIXTH_MIGRATION: readonly string[] = [
  CREATE_SETTING,
  CREATE_SUGGESTION,
  CREATE_SUGGESTED_TEXT,
  MARK_CAPTIONS_TYPED,
  MARK_ALT_TEXTS_TYPED,
  MARK_POSTS_SEEN,
]
