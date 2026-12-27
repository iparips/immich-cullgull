export class PhotoGroup {
  constructor(
    readonly photoIds: readonly string[],
    readonly isMadeByHand: boolean,
  ) {}

  remove(photoIds: readonly string[]): PhotoGroup {
    const removedIds = new Set(photoIds)
    return new PhotoGroup(
      this.photoIds.filter((id) => !removedIds.has(id)),
      this.isMadeByHand,
    )
  }
}
