export class PhotoGroup {
  constructor(
    readonly photoIds: readonly string[],
    readonly isMadeByHand: boolean,
    /** Random, and kept through every change, so that the group's address holds. */
    readonly id: string,
  ) {}

  /** Gives it a new ID. */
  static build(photoIds: readonly string[], isMadeByHand: boolean): PhotoGroup {
    return new PhotoGroup(photoIds, isMadeByHand, crypto.randomUUID())
  }

  remove(photoIds: readonly string[]): PhotoGroup {
    const removedIds = new Set(photoIds)
    return new PhotoGroup(
      this.photoIds.filter((id) => !removedIds.has(id)),
      this.isMadeByHand,
      this.id,
    )
  }
}
