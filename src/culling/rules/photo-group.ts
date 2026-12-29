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

  replacePhoto(fromId: string, toId: string): PhotoGroup {
    const photoIds = this.photoIds.map((id) => (id === fromId ? toId : id))
    return new PhotoGroup(photoIds, this.isMadeByHand, this.id)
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
