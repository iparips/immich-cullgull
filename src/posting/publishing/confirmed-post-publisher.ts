import type { TextRepository } from '../suggestions'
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
    private readonly texts: TextRepository,
    private readonly publisher: PostPublisher,
  ) {}

  /**
   * Saves the texts and ends their review, then publishes. Nothing may be awaited before that end, or
   * Mistral's answer could slip in. Throws as PostPublisher.publish does.
   */
  async publish(postId: number, confirmed: ConfirmedPost): Promise<PublishStarted> {
    this.guard.refuseOtherPhotos(postId, confirmed)
    const { caption, photos } = confirmed.content
    this.texts.saveConfirmed(postId, null, caption)
    photos.forEach(({ assetId, altText }) => this.texts.saveConfirmed(postId, assetId, altText))
    this.texts.endReview(postId)
    return this.publisher.publish(postId, confirmed)
  }
}
