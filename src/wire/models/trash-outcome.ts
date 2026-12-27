export interface TrashOutcome {
  movedIds: string[]
  keptIds: string[]
  /** Null when Immich accepted every batch. */
  failure: string | null
}
