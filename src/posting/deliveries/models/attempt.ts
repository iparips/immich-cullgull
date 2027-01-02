import type { AttemptAccount } from './attempt-account'
import type { Upload } from './upload'

/** One try at making the post. An interface, since ESLint allows a constructor four parameters. */
export interface Attempt {
  readonly id: number
  readonly account: AttemptAccount
  readonly caption: string
  readonly photoCount: number
  /** The posting time it serves, an ISO time. Null for one by hand. */
  readonly scheduledFor: string | null
  /** An ISO time. */
  readonly startedAt: string
  /** An ISO time. Null until just before the request that makes the post. */
  readonly createSentAt: string | null
  /** By position. */
  readonly uploads: readonly Upload[]
}
