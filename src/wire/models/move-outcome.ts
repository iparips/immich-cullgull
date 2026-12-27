export interface MoveOutcome {
  trashedIds: string[]
  archivedIds: string[]
  /** Asked for, but left where they were. */
  keptIds: string[]
  /** Null when every step worked. */
  failure: string | null
}
