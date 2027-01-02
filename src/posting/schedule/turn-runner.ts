import type { UnknownPostChecker } from '../publishing'
import type { Turn } from '../queue/models/turn'
import type { ScheduleParts } from './models/schedule-parts'
import { TurnFacts } from './models/turn-facts'
import type { TurnStep } from './models/turn-step'
import { TurnPlanner } from './turn-planner'
import type { TurnRecorder } from './turn-recorder'
import type { TurnTrier } from './turn-trier'

/** Far more than a turn needs. A mistake in the rules must not hold up the server. */
const MAX_STEPS = 20

export interface TurnSteps {
  trier: TurnTrier
  checker: UnknownPostChecker
  recorder: TurnRecorder
}

/**
 * Takes the open turn as far as it can go now.
 *
 * Externals:
 * - Immich API: reads
 * - Pixelfed API: reads, writes
 * - Posting database: reads, writes
 * - Key file: reads
 * - Prepared pictures folder: reads, writes
 */
export class TurnRunner {
  constructor(
    private readonly parts: ScheduleParts,
    private readonly steps: TurnSteps,
    private readonly nowFn: () => number,
  ) {}

  /** Plans and acts until the turn waits or has ended. */
  async run(stepsLeft = MAX_STEPS): Promise<void> {
    const turn = this.parts.turns.find()
    if (turn === null || turn.outcome !== null) return
    if (stepsLeft === 0) throw new Error('A posting time took too many steps.')
    const step = TurnPlanner.plan(this.readFacts(turn), this.nowFn())
    if (step.kind === 'wait') return
    await this.act(turn, step)
    await this.run(stepsLeft - 1)
  }

  private readFacts(turn: Turn): TurnFacts {
    const queuedIds = this.parts.queue.list().map(({ postId }) => postId)
    const sent = this.parts.deliveries.findByPostingTime(turn.dueAt)
    const lostPostId = queuedIds.find((postId) => this.findState(postId) === 'unknown') ?? null
    return new TurnFacts(turn, sent, lostPostId, sent !== null && queuedIds.includes(sent.postId))
  }

  private async act(turn: Turn, step: Exclude<TurnStep, { kind: 'wait' }>): Promise<void> {
    switch (step.kind) {
      case 'try':
        return this.steps.trier.tryNext(turn)
      case 'look':
        return this.look(turn, step.postId)
      case 'end':
        return this.steps.recorder.recordEnd(turn, step)
    }
  }

  /** One that settles the post lets the next try begin at once. */
  private async look(turn: Turn, postId: number): Promise<void> {
    this.steps.recorder.recordTry(turn)
    await this.steps.checker.checkIfUnknown(postId)
    const state = this.findState(postId)
    if (state === 'unknown') return this.steps.recorder.recordTrouble(turn, postId)
    if (state === 'published') this.parts.queue.remove(postId)
    this.parts.turns.saveNextTry(turn.dueAt, new Date(this.nowFn()).toISOString(), null)
  }

  private findState(postId: number) {
    return this.parts.deliveries.findDelivery(postId)?.state
  }
}
