import type { DeliveryRepository } from '../deliveries'
import type { PostRepository } from '../groups'
import { TagPattern } from '../rules'
import { PostingCalendar, type PostingTimesRepository } from '../settings'
import type { QueueView, TurnView } from '../wire/models/queue-view'
import type { QueueStores } from './models/queue-stores'
import type { Turn } from './models/turn'

const pattern = new TagPattern()

/**
 * Gathers what the page shows of the Queue.
 *
 * Externals:
 * - Posting database: reads
 */
export class QueueViewReader {
  constructor(
    private readonly stores: QueueStores,
    private readonly times: PostingTimesRepository,
    private readonly posts: PostRepository,
    private readonly deliveries: DeliveryRepository,
  ) {}

  read(): QueueView {
    const { queue, turns, states } = this.stores
    const turn = turns.find()
    const postIds = this.leavePublishedOut(queue.list()).map(({ postId }) => postId)
    return {
      postIds,
      dates: this.listDates(turn, postIds.length + 1),
      times: this.times.find(),
      pausedBy: states.find().pausedBy,
      removals: this.leavePublishedOut(queue.listRemovals()).map((removal) => ({
        ...removal,
        name: this.findName(removal.postId),
      })),
      turn: turn && this.buildTurn(turn),
    }
  }

  /** While a turn is open, the first place belongs to it. */
  private listDates(turn: Turn | null, count: number): string[] {
    const { pausedBy, countFrom } = this.stores.states.find()
    if (pausedBy !== null || countFrom === null) return []
    const moments = new PostingCalendar(this.times.find()).listNext(Date.parse(countFrom), count)
    const dates = moments.map((ms) => new Date(ms).toISOString())
    const isTurnOpen = turn?.outcome === null && dates.length > 0
    return isTurnOpen ? [turn.nextTryAt ?? turn.openedAt, ...dates.slice(0, -1)] : dates
  }

  /** While it is open, with the post that it sent last. */
  private buildTurn({ firstTryAt: _, ...turn }: Turn): TurnView {
    const sent = turn.outcome === null ? this.deliveries.findByPostingTime(turn.dueAt) : null
    const postId = turn.postId ?? sent?.postId ?? null
    return { ...turn, postId, name: postId === null ? null : this.findName(postId) }
  }

  /** The title, or the tag without cullgull/. */
  private findName(postId: number): string {
    const post = this.posts.findPost(postId)
    return post === null ? '' : (post.title ?? pattern.getShortName(post.tagName))
  }

  /** One can be published and not taken out yet. */
  private leavePublishedOut<T extends { postId: number }>(items: readonly T[]): T[] {
    return items.filter(({ postId }) => this.deliveries.findDelivery(postId)?.state !== 'published')
  }
}
