/** The photos shown side by side. A group is a shorthand for choosing them. */
export interface Comparison {
  readonly photoIds: readonly string[]
  readonly isGroup: boolean
  takeOut(photoId: string): void
  trashRest(): void
  /** Leaves these photos. A group is then marked looked at, and the next one shows. */
  moveOn(): void
}
