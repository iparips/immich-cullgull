export const PLATFORM = 'pixelfed'

// No row comes back when the post is in any state but failed.
export const BEGIN = `INSERT INTO delivery (post_id, platform, state, idempotency_key)
  VALUES (?, '${PLATFORM}', 'publishing', ?)
  ON CONFLICT (post_id, platform) DO UPDATE SET state = 'publishing', failure = NULL, fault = NULL
  WHERE delivery.state = 'failed' RETURNING post_id`
export const ADD_ATTEMPT = `INSERT INTO attempt
  (post_id, platform, server, account_id, username, caption, photo_count, scheduled_for, started_at)
  VALUES (?, '${PLATFORM}', ?, ?, ?, ?, ?, ?, ?)`
export const ADD_UPLOAD = `INSERT INTO upload
  (attempt_id, position, asset_id, is_edited, alt_text, media_id, uploaded_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)`
const IS_LAST_ATTEMPT = `? = (SELECT max(id) FROM attempt
  WHERE attempt.post_id = delivery.post_id AND attempt.platform = delivery.platform)`
export const MARK_CREATE_SENT = `UPDATE attempt SET create_sent_at = ? WHERE id = (
  SELECT ? FROM delivery WHERE post_id = ? AND platform = '${PLATFORM}' AND state = 'publishing'
  AND ${IS_LAST_ATTEMPT}) RETURNING id`
export const SETTLE = `UPDATE delivery SET state = ?, failure = ?, fault = ?, doubt = ?, check_after = ?
  WHERE post_id = ? AND platform = '${PLATFORM}' AND state IN ('publishing', 'unknown')
  AND ${IS_LAST_ATTEMPT} RETURNING post_id`
export const SAVE_PUBLISHED = `UPDATE delivery
  SET remote_id = ?, link = ?, published_at = ?, published_attempt_id = ?
  WHERE post_id = ? AND platform = '${PLATFORM}'`
export const INTERRUPT = `UPDATE delivery SET state = 'unknown', doubt = ?
  WHERE platform = '${PLATFORM}' AND state = 'publishing'`
export const LIST_UNKNOWN = `SELECT post_id FROM delivery
  WHERE platform = '${PLATFORM}' AND state = 'unknown' ORDER BY post_id`
