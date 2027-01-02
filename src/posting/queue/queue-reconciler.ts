import { AttemptFinder, type DeliveryRepository } from '../deliveries'
import type { Delivery } from '../deliveries/models/delivery'
import type { PostRepository } from '../groups'
import type { ImportListener } from '../groups/models/import-listener'
import { ApprovedPhotos } from './approved-photos'
import type { QueueEntry } from './models/queue-entry'
import type { QueueRepository } from './queue-repository'

/**
 * Takes out of the Queue what no longer belongs there.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class QueueReconciler implements ImportListener {
  constructor(
    private readonly queue: QueueRepository,
    private readonly posts: PostRepository,
    private readonly deliveries: DeliveryRepository,
  ) {}

  /**
   * Takes out each group whose photos changed, and says why. One that is publishing or unknown
   * waits for the first reading after it is settled.
   */
  handleImported(): void {
    this.queue
      .list()
      .filter(({ postId }) => !this.deliveries.isLocked(postId))
      .forEach((entry) => {
        const change = this.describeChange(entry)
        if (change !== null) this.queue.remove(entry.postId, change)
      })
  }

  /** Takes out each group that an attempt since its approval settled. */
  dropSent(): void {
    this.queue
      .list()
      .filter((entry) => this.isSettled(entry))
      .forEach(({ postId }) => this.queue.remove(postId))
  }

  private describeChange({ postId, photos }: QueueEntry): string | null {
    const post = this.posts.findPost(postId)
    return post && photos.describeChange(ApprovedPhotos.buildFrom(post))
  }

  private isSettled({ postId, lastAttemptId }: QueueEntry): boolean {
    const delivery = this.deliveries.findDelivery(postId)
    if (delivery === null) return false
    const isSentSince = AttemptFinder.getLast(delivery).id > (lastAttemptId ?? 0)
    return isSentSince && QueueReconciler.isOver(delivery)
  }

  /** The schedule goes on with one of its own that is unknown, or that a server kept from going. */
  private static isOver(delivery: Delivery): boolean {
    const { state, fault } = delivery
    const isByHand = AttemptFinder.getLast(delivery).scheduledFor === null
    if (state === 'failed') return !isByHand && fault === 'group'
    return state === 'published' || isByHand
  }
}
