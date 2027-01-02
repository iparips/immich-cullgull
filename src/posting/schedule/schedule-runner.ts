import type { QueueReconciler, QueueStores } from '../queue'
import { QueueState } from '../queue/models/queue-state'
import { PostingCalendar, type PostingTimesRepository } from '../settings'
import type { ScheduleLogger } from './schedule-logger'
import type { TurnRunner } from './turn-runner'

export interface ScheduleSteps {
  reconciler: QueueReconciler
  turnRunner: TurnRunner
}

export interface ScheduleContext {
  logger: ScheduleLogger
  nowFn: () => number
}

/**
 * Sends one group for each posting time that has come.
 *
 * Externals:
 * - Immich API: reads
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 */
export class ScheduleRunner {
  constructor(
    private readonly stores: QueueStores,
    private readonly times: PostingTimesRepository,
    private readonly steps: ScheduleSteps,
    private readonly context: ScheduleContext,
  ) {}

  /** Opens the turn of a posting time that has come, and carries on with the one that is open. */
  async runDue(): Promise<void> {
    this.steps.reconciler.dropSent()
    const state = this.stores.states.find()
    if (state.pausedBy !== null) return
    const dueMs = this.findDue(state)
    if (dueMs !== null) this.takeDue(state, dueMs)
    await this.steps.turnRunner.run()
  }

  /** The first one not yet handled, however many have passed since. Null when none has come. */
  private findDue({ countFrom }: QueueState): number | null {
    if (countFrom === null) return null
    const nextMs = new PostingCalendar(this.times.find()).findNext(Date.parse(countFrom))
    return nextMs !== null && nextMs <= this.context.nowFn() ? nextMs : null
  }

  /** An empty Queue uses the posting time up. */
  private takeDue({ pausedBy, account }: QueueState, dueMs: number): void {
    const { queue, turns, states } = this.stores
    if (queue.list().length === 0) {
      const now = new Date(this.context.nowFn()).toISOString()
      states.save(new QueueState(pausedBy, now, account))
      return
    }
    this.context.logger.logOpened(turns.open(new Date(dueMs).toISOString()))
  }
}
