import { AttemptFinder, type DeliveryRepository } from '../deliveries'
import type { PostRepository } from '../groups'
import { PostingRefusal } from '../models/posting-refusal'
import type { ConfirmedTextSaver, PublishGuard } from '../publishing'
import type { ConfirmedPost } from '../publishing/models/confirmed-post'
import { ApprovedPhotos, type QueueRepository, type QueueSwitch } from '../queue'
import type { TextRepository } from '../suggestions'

export interface ApproverParts {
  queue: QueueRepository
  queueSwitch: QueueSwitch
  deliveries: DeliveryRepository
  texts: TextRepository
}

/**
 * Puts a group in the Queue.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class QueueApprover {
  constructor(
    private readonly saver: ConfirmedTextSaver,
    private readonly guard: PublishGuard,
    private readonly posts: PostRepository,
    private readonly parts: ApproverParts,
  ) {}

  /**
   * Saves what was confirmed first, and ends its review. Awaits nothing, or Mistral's answer could
   * slip in. Throws PostingRefusal.
   */
  approve(postId: number, confirmed: ConfirmedPost): void {
    this.saver.save(postId, confirmed)
    this.guard.refuseUnready(postId)
    const post = this.posts.findPost(postId)
    if (post === null) throw PostingRefusal.notHere()
    const { queue, queueSwitch, deliveries, texts } = this.parts
    const delivery = deliveries.findDelivery(postId)
    const lastAttemptId = delivery && AttemptFinder.getLast(delivery).id
    texts.endReview(postId)
    queueSwitch.prepareForGroup()
    queue.add(postId, ApprovedPhotos.buildFrom(post), lastAttemptId)
  }
}
