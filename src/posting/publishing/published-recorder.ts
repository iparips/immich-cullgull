import type { DeliveryRepository } from '../deliveries'
import type { PreparedPhotoRepository } from '../photos'
import type { RemotePost } from '../pixelfed/posts/models/remote-post'
import type { PostsViewReader } from '../posts-view'
import { ErrorCause } from './error-cause'
import type { PublishingLogger } from './publishing-logger'

/**
 * Saves a post as published, then deletes the prepared files no group uses any more.
 *
 * Externals:
 * - Posting database: reads, writes
 * - Prepared pictures folder: writes
 */
export class PublishedRecorder {
  constructor(
    private readonly deliveries: DeliveryRepository,
    private readonly viewReader: PostsViewReader,
    private readonly preparedRepository: PreparedPhotoRepository,
    private readonly logger: PublishingLogger,
  ) {}

  /** Throws only when it cannot save, so a file left behind never makes the post look unknown. */
  async record(postId: number, attemptId: number, post: RemotePost): Promise<void> {
    this.deliveries.markPublished(postId, attemptId, post)
    this.logger.logPublished(postId, post.id)
    try {
      await this.preparedRepository.deleteAllBut(this.viewReader.listKeys())
    } catch (error) {
      this.logger.logFilesKept(postId, ErrorCause.describe(error))
    }
  }
}
