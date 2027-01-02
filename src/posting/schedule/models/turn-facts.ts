import type { Delivery } from '../../deliveries/models/delivery'
import type { Turn } from '../../queue/models/turn'

/** What is saved when a turn is planned. */
export class TurnFacts {
  constructor(
    readonly turn: Turn,
    /** The post whose last attempt serves the turn's posting time. */
    readonly sent: Delivery | null,
    /** The first queued post that is unknown. */
    readonly lostPostId: number | null,
    readonly isSentQueued: boolean,
  ) {}
}
