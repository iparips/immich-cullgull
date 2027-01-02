import type { Attempt } from './attempt'
import type { DeliveryState } from './delivery-state'
import type { Doubt } from './doubt'

/** One post on one platform. An interface, since ESLint allows a constructor four parameters. */
export interface Delivery {
  readonly postId: number
  readonly state: DeliveryState
  readonly idempotencyKey: string
  /** Null unless failed. */
  readonly failure: string | null
  /** Null unless unknown. */
  readonly doubt: Doubt | null
  /** Oldest first. Never empty. */
  readonly attempts: readonly Attempt[]
  /** at is an ISO time. */
  readonly published: {
    readonly link: string
    readonly at: string
    readonly attemptId: number
  } | null
}
