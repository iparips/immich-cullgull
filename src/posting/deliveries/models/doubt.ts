/** Why a post is unknown. */
export interface Doubt {
  readonly reason: string
  /** The ISO time before which looking again cannot settle it. */
  readonly checkAfter: string | null
}
