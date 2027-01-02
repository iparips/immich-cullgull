import type { FoundGroup } from '../immich/models/found-group'
import type { FoundPhoto } from '../immich/models/found-photo'
import { type SqlDatabase, SqlTransaction } from '../store'

const SAVE_PHOTO = `INSERT INTO photo (
  post_id, asset_id, position, file_name, is_edited, picture_version, camera, other_tags
) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
ON CONFLICT (post_id, asset_id) DO UPDATE SET
  position = excluded.position, file_name = excluded.file_name, is_edited = excluded.is_edited,
  picture_version = excluded.picture_version, camera = excluded.camera,
  other_tags = excluded.other_tags`

/**
 * Writes what a refresh found, and no text the user typed.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class FoundGroupWriter {
  constructor(private readonly database: SqlDatabase) {}

  /** All in one transaction. */
  write(groups: readonly FoundGroup[]): void {
    SqlTransaction.run(this.database, () => {
      this.database.exec('UPDATE photo SET position = NULL')
      this.database.exec('UPDATE post SET video_count = 0')
      this.orderByNameKnown(groups).forEach((group) => this.writeGroup(group))
    })
  }

  /** A post goes to the tag with its name before a renamed tag can claim it by ID. */
  private orderByNameKnown(groups: readonly FoundGroup[]): FoundGroup[] {
    const known = new Set(groups.filter(({ tagName }) => this.findId('tag_name', tagName) !== null))
    return [...known, ...groups.filter((group) => !known.has(group))]
  }

  private writeGroup(group: FoundGroup): void {
    const { tagId, tagName, photos, videoCount } = group
    const postId =
      this.findId('tag_name', tagName) ?? this.findId('tag_id', tagId) ?? this.insertPost(tagName)
    this.database
      .prepare('UPDATE post SET tag_id = NULL WHERE tag_id = ? AND id <> ?')
      .run(tagId, postId)
    this.database
      .prepare('UPDATE post SET tag_name = ?, tag_id = ?, video_count = ? WHERE id = ?')
      .run(tagName, tagId, videoCount, postId)
    photos.forEach((photo, index) => this.writePhoto(postId, photo, index + 1))
  }

  private writePhoto(postId: number, photo: FoundPhoto, position: number): void {
    const { assetId, fileName, isEdited, pictureVersion } = photo
    const lists = [JSON.stringify(photo.camera), JSON.stringify(photo.otherTags)]
    this.database
      .prepare(SAVE_PHOTO)
      .run(postId, assetId, position, fileName, isEdited ? 1 : 0, pictureVersion, ...lists)
  }

  private findId(column: 'tag_name' | 'tag_id', value: string): number | null {
    const statement = this.database.prepare(`SELECT id FROM post WHERE ${column} = ?`)
    return (statement.get(value) as { id: number } | null | undefined)?.id ?? null
  }

  private insertPost(tagName: string): number {
    const statement = this.database.prepare('INSERT INTO post (tag_name) VALUES (?) RETURNING id')
    return (statement.get(tagName) as { id: number }).id
  }
}
