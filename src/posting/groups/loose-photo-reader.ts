import type { Photo } from '../../shared/wire/models/photo'
import { type DeliveryRepository, PublishedUploads } from '../deliveries'
import type { PublishedPhoto } from '../wire/models/published-photo'
import type { AlbumPhotoRepository } from './album-photo-repository'
import type { PostRepository } from './post-repository'

/**
 * Tells which photos of the album can go in a new group. The group of a published post is over, so
 * its tag does not count.
 *
 * Externals:
 * - Posting database: reads
 */
export class LoosePhotoReader {
  constructor(
    private readonly posts: PostRepository,
    private readonly albumPhotos: AlbumPhotoRepository,
    private readonly deliveries: DeliveryRepository,
  ) {}

  /** Oldest first. In no unpublished group, and never published. */
  listPhotos(): Photo[] {
    const uploads = this.readUploads()
    const times = uploads.buildLastTimes()
    return this.listUngrouped(uploads).filter(({ id }) => !times.has(id))
  }

  /** Oldest first. In no unpublished group, and published before. */
  listPublished(): PublishedPhoto[] {
    const uploads = this.readUploads()
    const times = uploads.buildLastTimes()
    return this.listUngrouped(uploads).flatMap((photo) => {
      const publishedAt = times.get(photo.id)
      return publishedAt === undefined ? [] : [{ photo, publishedAt }]
    })
  }

  private listUngrouped(uploads: PublishedUploads): Photo[] {
    const groups = this.posts.listPosts().filter(({ id }) => !uploads.isPublished(id))
    const groupedIds = new Set(
      groups.flatMap(({ photos }) => photos.map(({ found }) => found.assetId)),
    )
    return this.albumPhotos.listPhotos().filter(({ id }) => !groupedIds.has(id))
  }

  private readUploads(): PublishedUploads {
    return new PublishedUploads(this.deliveries.listDeliveries())
  }
}
