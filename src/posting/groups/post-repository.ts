import type { CameraDetails } from '../immich/models/camera-details'
import type { FoundGroup } from '../immich/models/found-group'
import { PostingRefusal } from '../models/posting-refusal'
import type { SqlDatabase } from '../store'
import { FoundGroupWriter } from './found-group-writer'
import type { Post } from './models/post'
import { PostPhoto } from './models/post-photo'

const NOT_HERE = 'This photo or group is no longer here. Reload the page.'
const LIST_IN_ALBUM = `SELECT * FROM post WHERE video_count > 0
  OR id IN (SELECT post_id FROM photo WHERE position IS NOT NULL)`
const LIST_PHOTOS = `SELECT * FROM photo WHERE post_id = ? AND position IS NOT NULL
  ORDER BY position`

interface PostRow {
  id: number
  tag_name: string
  caption: string
  video_count: number
}

interface PhotoRow {
  asset_id: string
  file_name: string
  is_edited: number
  picture_version: string
  camera: string
  other_tags: string
  alt_text: string
}

/** Every group ever found, with the text typed for it, kept in the database. */
export class PostRepository {
  constructor(private readonly database: SqlDatabase) {}

  /** Those with a photo or a video in the album, by tag name. */
  listPosts(): Post[] {
    const rows = this.database.prepare(LIST_IN_ALBUM).all() as PostRow[]
    return rows.map((row) => this.buildPost(row)).sort((a, b) => a.tagName.localeCompare(b.tagName))
  }

  /** Null for an ID never given. */
  findPost(postId: number): Post | null {
    const statement = this.database.prepare('SELECT * FROM post WHERE id = ?')
    const row = statement.get(postId) as PostRow | null | undefined
    return row ? this.buildPost(row) : null
  }

  /** All in one transaction. Text the user typed stays. */
  saveFound(groups: readonly FoundGroup[]): void {
    new FoundGroupWriter(this.database).write(groups)
  }

  /** Throws PostingRefusal when there is no such post. */
  saveCaption(postId: number, caption: string): void {
    const sql = 'UPDATE post SET caption = ? WHERE id = ? RETURNING id'
    if (!this.database.prepare(sql).get(caption, postId)) throw new PostingRefusal(NOT_HERE)
  }

  /** Throws PostingRefusal when the post has no such photo. */
  saveAltText(postId: number, assetId: string, altText: string): void {
    const sql = `UPDATE photo SET alt_text = ? WHERE post_id = ? AND asset_id = ?
      RETURNING asset_id`
    if (!this.database.prepare(sql).get(altText, postId, assetId)) {
      throw new PostingRefusal(NOT_HERE)
    }
  }

  private buildPost({ id, tag_name, caption, video_count }: PostRow): Post {
    const rows = this.database.prepare(LIST_PHOTOS).all(id) as PhotoRow[]
    const photos = rows.map((row) => PostRepository.buildPhoto(row))
    return { id, tagName: tag_name, caption, photos, videoCount: video_count }
  }

  private static buildPhoto(row: PhotoRow): PostPhoto {
    const found = {
      assetId: row.asset_id,
      fileName: row.file_name,
      isEdited: row.is_edited === 1,
      pictureVersion: row.picture_version,
      camera: JSON.parse(row.camera) as CameraDetails,
      otherTags: JSON.parse(row.other_tags) as string[],
    }
    return new PostPhoto(found, row.alt_text)
  }
}
