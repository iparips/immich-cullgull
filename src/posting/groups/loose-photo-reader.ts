import type { Photo } from '../../shared/wire/models/photo'
import type { AlbumPhotoRepository } from './album-photo-repository'
import type { PostRepository } from './post-repository'

/**
 * Tells which photos of the album are in no group.
 *
 * Externals:
 * - Posting database: reads
 */
export class LoosePhotoReader {
  constructor(
    private readonly posts: PostRepository,
    private readonly albumPhotos: AlbumPhotoRepository,
  ) {}

  /** Oldest first. */
  listPhotos(): Photo[] {
    const groupedIds = new Set(
      this.posts.listPosts().flatMap(({ photos }) => photos.map(({ found }) => found.assetId)),
    )
    return this.albumPhotos.listPhotos().filter(({ id }) => !groupedIds.has(id))
  }
}
