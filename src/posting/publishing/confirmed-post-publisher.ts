import type { TextRepository } from '../suggestions'
import type { ConfirmedTextSaver } from './confirmed-text-saver'
import type { ConfirmedPost } from './models/confirmed-post'
import type { PublishStarted } from './models/publish-started'
import type { PostPublisher } from './post-publisher'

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
    private readonly saver: ConfirmedTextSaver,
    private readonly publisher: PostPublisher,
    private readonly texts: TextRepository,
  ) {}

  /**
   * Saves the texts and ends their review, then publishes. Nothing may be awaited before that end, or
   * Mistral's answer could slip in. Throws as PostPublisher.publish does.
   */
  async publish(postId: number, confirmed: ConfirmedPost): Promise<PublishStarted> {
    this.saver.save(postId, confirmed)
    this.texts.endReview(postId)
    return this.publisher.publish(postId, confirmed)
  }
}
