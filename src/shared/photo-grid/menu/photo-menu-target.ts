/** The photos a right-click acts on, and where it was. */
export class PhotoMenuTarget {
  constructor(
    readonly photoIds: readonly string[],
    readonly x: number,
    readonly y: number,
    /** The one under the pointer. */
    readonly clickedId: string,
  ) {}

  /** Every selected photo when the one clicked is among them, or else that one alone. */
  static build(
    photoId: string,
    selectedIds: ReadonlySet<string>,
    { x, y }: { x: number; y: number },
  ): PhotoMenuTarget {
    const photoIds = selectedIds.has(photoId) ? [...selectedIds] : [photoId]
    return new PhotoMenuTarget(photoIds, x, y, photoId)
  }
}
