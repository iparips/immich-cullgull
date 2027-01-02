import type { Delivery } from '../deliveries/models/delivery'
import type { Turn } from '../queue/models/turn'
import type { ScheduleParts } from './models/schedule-parts'
import type { EndStep } from './models/turn-step'
import { RetryTimes } from './retry-times'
import type { ScheduleLogger } from './schedule-logger'

/**
 * Saves how a turn goes on, and what its end means for the Queue.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class TurnRecorder {
  constructor(
    private readonly parts: ScheduleParts,
    private readonly logger: ScheduleLogger,
    private readonly nowFn: () => number,
  ) {}

  /** Before a try or a look, so that a stop in the middle still waits for the next one. */
  recordTry({ dueAt, firstTryAt }: Turn): void {
    const nowMs = this.nowFn()
    const firstTryMs = firstTryAt === null ? nowMs : Date.parse(firstTryAt)
    const nextTryMs = RetryTimes.findNext(firstTryMs, nowMs)
    const nextTryAt = nextTryMs === null ? null : new Date(nextTryMs).toISOString()
    this.parts.turns.saveTry(dueAt, new Date(firstTryMs).toISOString(), nextTryAt)
  }

  /** What the turn waits for, when the post is neither published nor refused. */
  recordTrouble({ dueAt }: Turn, postId: number): void {
    const delivery = this.parts.deliveries.findDelivery(postId)
    const trouble = delivery && TurnRecorder.findTrouble(delivery)
    if (trouble) this.parts.turns.saveTrouble(dueAt, trouble)
  }

  /** The Queue comes first: a stop in between leaves a turn that ends the same way again. */
  recordEnd(turn: Turn, step: EndStep): void {
    const { outcome, postId } = step
    const isOver = outcome === 'published' || outcome === 'refused' || outcome === 'unknown'
    if (isOver && postId !== null) this.parts.queue.remove(postId)
    this.parts.turns.end(turn.dueAt, outcome, postId)
    if (outcome === 'access') this.parts.queueSwitch.pause('access')
    this.logger.logEnded(turn, step)
  }

  private static findTrouble({ state, fault, failure, doubt }: Delivery): string | null {
    if (state === 'unknown') return doubt?.reason ?? null
    const isOfServer = fault === 'server' || fault === 'absent'
    return state === 'failed' && isOfServer ? failure : null
  }
}
