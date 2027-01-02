import { AttemptFinder, type DeliveryRepository } from '../deliveries'
import type { PostRepository } from '../groups'
import { PostingRefusal } from '../models/posting-refusal'
import type { ConfirmedTextSaver, PublishGuard } from '../publishing'
import type { ConfirmedPost } from '../publishing/models/confirmed-post'
import { ApprovedPhotos, type QueueRepository, type QueueSwitch } from '../queue'

export interface ApproverParts {
  queue: QueueRepository
  queueSwitch: QueueSwitch
  deliveries: DeliveryRepository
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

  /** Saves what was confirmed first. Awaits nothing. Throws PostingRefusal. */
  approve(postId: number, confirmed: ConfirmedPost): void {
    this.saver.save(postId, confirmed)
    this.guard.refuseUnready(postId)
    const post = this.posts.findPost(postId)
    if (post === null) throw PostingRefusal.notHere()
    const { queue, queueSwitch, deliveries } = this.parts
    const delivery = deliveries.findDelivery(postId)
    const lastAttemptId = delivery && AttemptFinder.getLast(delivery).id
    queueSwitch.prepareForGroup()
    queue.add(postId, ApprovedPhotos.buildFrom(post), lastAttemptId)
  }
}
