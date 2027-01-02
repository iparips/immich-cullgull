import type { PostRepository } from '../groups'
import type { ConfirmedPost } from './models/confirmed-post'
import type { PublishStarted } from './models/publish-started'
import type { PostPublisher } from './post-publisher'
import type { PublishGuard } from './publish-guard'

/**
 * Publishes what the user confirmed on the page, or nothing.
 *
 * Externals:
 * - Immich API: reads
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 */
export class ConfirmedPostPublisher {
  constructor(
    private readonly guard: PublishGuard,
    private readonly posts: PostRepository,
    private readonly publisher: PostPublisher,
  ) {}

  /** Saves the texts that were confirmed, then publishes. Throws as PostPublisher.publish does. */
  async publish(postId: number, confirmed: ConfirmedPost): Promise<PublishStarted> {
    this.guard.refuseOtherPhotos(postId, confirmed)
    const { caption, photos } = confirmed.content
    this.posts.saveCaption(postId, caption)
    photos.forEach(({ assetId, altText }) => this.posts.saveAltText(postId, assetId, altText))
    return this.publisher.publish(postId, confirmed)
  }
}
