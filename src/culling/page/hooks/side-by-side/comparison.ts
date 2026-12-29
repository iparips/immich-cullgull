/** The photos shown side by side. A group is a shorthand for choosing them. */
export interface Comparison {
  readonly photoIds: readonly string[]
  readonly isGroup: boolean
  takeOut(photoId: string): void
  /** Closes the view once all have moved. */
  trashUnpicked(): void
  /** Marks a group looked at, on the way to the grid. */
  leave(): void
  /** Leaves a group for the next one. */
  openNext(): void
}
