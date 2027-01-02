import type { PostRepository } from '../groups'
import { type SqlDatabase, SqlTransaction } from '../store'
import type { TextKey } from './models/suggestion'

// An empty asset ID stands for the caption.
const FIND_TEXT = `SELECT caption AS text FROM post WHERE id = ?1 AND ?2 = ''
  UNION ALL SELECT alt_text FROM photo WHERE post_id = ?1 AND asset_id = ?2`
const SAVE_TYPED = `INSERT INTO suggested_text (post_id, asset_id, origin) VALUES (?, ?, 'typed')
  ON CONFLICT (post_id, asset_id) DO UPDATE SET origin = 'typed', is_awaited = 0`
const SETTLE_FAILED = `UPDATE suggestion SET state = 'idle', failure = NULL
  WHERE post_id = ?1 AND state = 'failed'
  AND NOT EXISTS (SELECT 1 FROM suggested_text WHERE post_id = ?1 AND is_awaited = 1)`

/**
 * Keeps each caption and alt text together with who wrote it, in the database.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class TextRepository {
  constructor(
    private readonly database: SqlDatabase,
    private readonly posts: PostRepository,
  ) {}

  /** Throws PostingRefusal as PostRepository.saveCaption and saveAltText do. */
  saveTyped(postId: number, key: TextKey, text: string): void {
    SqlTransaction.run(this.database, () => {
      if (this.findText(postId, key) === text) return
      this.saveText(postId, key, text)
      this.database.prepare(SAVE_TYPED).run(postId, key ?? '')
      this.database.prepare(SETTLE_FAILED).run(postId)
    })
  }

  /** Null when the post has no such text. */
  private findText(postId: number, key: TextKey): string | null {
    const row = this.database.prepare(FIND_TEXT).get(postId, key ?? '')
    return (row as { text: string } | null | undefined)?.text ?? null
  }

  private saveText(postId: number, key: TextKey, text: string): void {
    if (key === null) this.posts.saveCaption(postId, text)
    else this.posts.saveAltText(postId, key, text)
  }
}
