export class PhotoGroup {
  constructor(
    readonly photoIds: readonly string[],
    readonly hiddenIds: ReadonlySet<string>,
    readonly isMadeByHand: boolean,
  ) {}

  getShownIds(): string[] {
    return this.photoIds.filter((id) => !this.hiddenIds.has(id))
  }

  hide(photoId: string): PhotoGroup {
    return new PhotoGroup(this.photoIds, new Set([...this.hiddenIds, photoId]), this.isMadeByHand)
  }

  showAll(): PhotoGroup {
    return new PhotoGroup(this.photoIds, new Set(), this.isMadeByHand)
  }

  remove(photoIds: readonly string[]): PhotoGroup {
    const removedIds = new Set(photoIds)
    return new PhotoGroup(
      this.photoIds.filter((id) => !removedIds.has(id)),
      new Set([...this.hiddenIds].filter((id) => !removedIds.has(id))),
      this.isMadeByHand,
    )
  }
}
