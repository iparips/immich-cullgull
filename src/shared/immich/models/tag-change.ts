export interface PhotoRefusal {
  readonly photoId: string
  /** Immich's own word, such as no_permission. */
  readonly reason: string
}

/** A photo already as asked is in neither list. */
export class TagChange {
  constructor(
    readonly changedIds: readonly string[],
    readonly refusals: readonly PhotoRefusal[],
  ) {}

  static buildEmpty(): TagChange {
    return new TagChange([], [])
  }

  /** Each photo once in each list. */
  static merge(changes: readonly TagChange[]): TagChange {
    const refusals = changes.flatMap((change) => change.refusals)
    return new TagChange(
      [...new Set(changes.flatMap(({ changedIds }) => changedIds))],
      refusals.filter(
        ({ photoId }, index) =>
          refusals.findIndex((refusal) => refusal.photoId === photoId) === index,
      ),
    )
  }
}
