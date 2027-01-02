import type { StrayTag } from '../immich/models/stray-tag'
import type { SqlDatabase } from '../store'
import { AlbumChoice } from './models/album-choice'

const SAVE = `INSERT OR REPLACE INTO album_choice (id, album_id, album_name, read_at, stray_tags)
  VALUES (1, ?, ?, ?, ?)`

interface AlbumChoiceRow {
  album_id: string
  album_name: string
  read_at: string
  stray_tags: string
}

/**
 * Keeps the one album to post from, in the database.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class AlbumChoiceRepository {
  constructor(private readonly database: SqlDatabase) {}

  find(): AlbumChoice | null {
    const statement = this.database.prepare('SELECT * FROM album_choice')
    const row = statement.get() as AlbumChoiceRow | null | undefined
    if (!row) return null
    const album = { id: row.album_id, name: row.album_name }
    return new AlbumChoice(album, row.read_at, JSON.parse(row.stray_tags) as StrayTag[])
  }

  /** Replaces the album chosen before. */
  save({ album, readAt, strayTags }: AlbumChoice): void {
    this.database.prepare(SAVE).run(album.id, album.name, readAt, JSON.stringify(strayTags))
  }
}
