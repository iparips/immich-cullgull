import type { Photo } from '../../shared/wire/models/photo'
import { type SqlDatabase, SqlTransaction } from '../store'

const SAVE = 'INSERT INTO album_photo (asset_id, position, photo) VALUES (?, ?, ?)'

interface AlbumPhotoRow {
  photo: string
}

/**
 * Keeps every photo of the album at the last read, in the database.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class AlbumPhotoRepository {
  constructor(private readonly database: SqlDatabase) {}

  /** Replaces those kept before, in one transaction. */
  save(photos: readonly Photo[]): void {
    SqlTransaction.run(this.database, () => {
      this.database.exec('DELETE FROM album_photo')
      const statement = this.database.prepare(SAVE)
      photos.forEach((photo, index) => statement.run(photo.id, index + 1, JSON.stringify(photo)))
    })
  }

  /** Oldest first. */
  listPhotos(): Photo[] {
    const statement = this.database.prepare('SELECT photo FROM album_photo ORDER BY position')
    return (statement.all() as AlbumPhotoRow[]).map((row) => AlbumPhotoRepository.parsePhoto(row))
  }

  /** Null when the album did not hold it. */
  findPhoto(assetId: string): Photo | null {
    const statement = this.database.prepare('SELECT photo FROM album_photo WHERE asset_id = ?')
    const row = statement.get(assetId) as AlbumPhotoRow | null | undefined
    return row ? AlbumPhotoRepository.parsePhoto(row) : null
  }

  private static parsePhoto({ photo }: AlbumPhotoRow): Photo {
    return JSON.parse(photo) as Photo
  }
}
