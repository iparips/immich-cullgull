import type { GroupView, PostsView } from '../wire/models/posts-view'
import type { QueueView } from '../wire/models/queue-view'
import { GroupContents } from './group-contents'

/** Which groups are queued, and when each goes out. */
export class QueuePlaces {
  constructor(private readonly view: PostsView) {}

  /** The groups that are not queued, as Groups lists them. */
  listOpen(): GroupView[] {
    return this.view.groups.filter(({ postId }) => !this.isQueued(postId))
  }

  /** In the order they go out. */
  listQueued(): GroupView[] {
    const { groups, queue } = this.view
    return queue.postIds.flatMap((id) => groups.filter(({ postId }) => postId === id))
  }

  isQueued(postId: number): boolean {
    return this.view.queue.postIds.includes(postId)
  }

  /** It is queued, and failed for a reason that the Queue tries again after. */
  isRetried({ postId, delivery }: GroupView): boolean {
    if (delivery?.state !== 'failed' || !this.isQueued(postId)) return false
    return delivery.fault === 'server' || delivery.fault === 'absent'
  }

  /** Why it left the Queue by itself, or null. */
  findRemoval(postId: number): QueueView['removals'][number] | null {
    return this.view.queue.removals.find((removal) => removal.postId === postId) ?? null
  }

  /** Of the groups that are not in the album now. */
  listRemovalsOutsideAlbum(): QueueView['removals'] {
    const { groups, queue } = this.view
    return queue.removals.filter(
      (removal) => !groups.some(({ postId }) => postId === removal.postId),
    )
  }

  /** An ISO time. Null for a group that is not queued, and while there are no dates. */
  findDate(postId: number): string | null {
    const { postIds, dates } = this.view.queue
    return dates[postIds.indexOf(postId)] ?? null
  }

  /**
   * The next group after that one, or null. Goes round to the first. One with suggested text to
   * review comes before any other.
   */
  findNextOpen(postId: number): GroupView | null {
    const { groups } = this.view
    const index = groups.findIndex((group) => group.postId === postId)
    const inTurn = [...groups.slice(index + 1), ...groups.slice(0, index + 1)]
    const open = inTurn.filter((group) => this.isOpen(group) && group.postId !== postId)
    return open.find(({ suggestion }) => suggestion?.isToReview) ?? open[0] ?? null
  }

  private isOpen(group: GroupView): boolean {
    return !this.isQueued(group.postId) && !GroupContents.isLocked(group)
  }
}
