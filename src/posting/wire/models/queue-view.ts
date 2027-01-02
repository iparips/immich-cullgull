import type { PausedBy } from '../../queue/models/queue-state'
import type { Turn } from '../../queue/models/turn'

/** Each time is an ISO time. */
export interface QueueView {
  /** In the order they go out. */
  postIds: readonly number[]
  /** One for each place, and one for a group that would join. Empty while paused or without posting times. */
  dates: readonly string[]
  times: { weekdays: readonly number[]; clockTime: string; timeZone: string } | null
  pausedBy: PausedBy | null
  /** Why each group left by itself. name is the title, or the tag without cullgull/. */
  removals: readonly { postId: number; name: string; reason: string; removedAt: string }[]
  /** What the latest posting time did, or does. */
  turn: TurnView | null
}

export interface TurnView extends Omit<Turn, 'firstTryAt'> {
  /** As in removals. Null without a post. */
  name: string | null
}
