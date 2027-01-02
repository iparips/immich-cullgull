export type TurnOutcome =
  'published' | 'refused' | 'unsent' | 'unknown' | 'none' | 'access' | 'closed'

/**
 * The handling of one posting time. Each time is an ISO time. An interface, since ESLint allows a
 * constructor four parameters.
 */
export interface Turn {
  readonly dueAt: string
  readonly openedAt: string
  readonly firstTryAt: string | null
  readonly nextTryAt: string | null
  readonly waitsFor: 'server' | 'edit' | null
  /** In the words the page shows. */
  readonly trouble: string | null
  readonly troubleSince: string | null
  /** Null while it is open. */
  readonly outcome: TurnOutcome | null
  /** The post it ended with. */
  readonly postId: number | null
  readonly endedAt: string | null
}
