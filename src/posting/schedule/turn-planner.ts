import type { Delivery } from '../deliveries/models/delivery'
import type { TurnOutcome } from '../queue/models/turn'
import type { TurnFacts } from './models/turn-facts'
import type { EndStep, TurnStep } from './models/turn-step'

/** Decides what a turn does next, from what is saved alone. */
export class TurnPlanner {
  static plan(facts: TurnFacts, nowMs: number): TurnStep {
    return TurnPlanner.planSent(facts) ?? TurnPlanner.planNextTry(facts, nowMs)
  }

  /** Null when what was sent settles nothing. */
  private static planSent({ sent, isSentQueued }: TurnFacts): TurnStep | null {
    switch (sent?.state) {
      case 'published':
        return TurnPlanner.end('published', sent.postId)
      case 'failed':
        return TurnPlanner.planFailed(sent)
      case 'unknown':
        return isSentQueued ? null : TurnPlanner.end('unknown', sent.postId)
      case 'publishing':
        // Its end could not be saved. The next start makes it unknown, and looks for it.
        return { kind: 'wait' }
      default:
        return null
    }
  }

  private static planFailed({ fault, postId }: Delivery): EndStep | null {
    if (fault === 'group') return TurnPlanner.end('refused', postId)
    return fault === 'access' ? TurnPlanner.end('access', postId) : null
  }

  private static planNextTry(facts: TurnFacts, nowMs: number): TurnStep {
    const { turn, lostPostId } = facts
    const { firstTryAt, nextTryAt } = turn
    if (nextTryAt !== null && Date.parse(nextTryAt) > nowMs) return { kind: 'wait' }
    if (firstTryAt !== null && nextTryAt === null) return TurnPlanner.giveUp(facts)
    return lostPostId === null ? { kind: 'try' } : { kind: 'look', postId: lostPostId }
  }

  private static giveUp({ sent, lostPostId }: TurnFacts): EndStep {
    const unknownId = sent?.state === 'unknown' ? sent.postId : lostPostId
    return unknownId === null
      ? TurnPlanner.end('unsent', sent?.postId ?? null)
      : TurnPlanner.end('unknown', unknownId)
  }

  private static end(outcome: TurnOutcome, postId: number | null): EndStep {
    return { kind: 'end', outcome, postId }
  }
}
