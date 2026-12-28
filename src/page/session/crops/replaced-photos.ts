/** Leads from a photo that was replaced to the one shown for it. */
export class ReplacedPhotos {
  constructor(private readonly nextIds: ReadonlyMap<string, string> = new Map()) {}

  /** Drops any lead from toId, so that no two leads form a circle. */
  replace(fromId: string, toId: string): ReplacedPhotos {
    if (fromId === toId) return this
    const others = [...this.nextIds].filter(([id]) => id !== toId)
    return new ReplacedPhotos(new Map([...others, [fromId, toId]]))
  }

  /** The ID itself when nothing replaced it. */
  find(photoId: string): string {
    const nextId = this.nextIds.get(photoId)
    return nextId === undefined ? photoId : this.find(nextId)
  }
}
