/** The photos a right-click acts on, and where it was. */
export class PhotoMenuTarget {
  constructor(
    readonly photoIds: readonly string[],
    readonly x: number,
    readonly y: number,
  ) {}

  /** Every selected photo when the one clicked is among them, or else that one alone. */
  static build(
    photoId: string,
    selectedIds: ReadonlySet<string>,
    { x, y }: { x: number; y: number },
  ): PhotoMenuTarget {
    return new PhotoMenuTarget(selectedIds.has(photoId) ? [...selectedIds] : [photoId], x, y)
  }
}
