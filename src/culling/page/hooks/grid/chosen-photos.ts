type PhotoIds = readonly string[]

interface PhotoRange {
  startId: string
  endId: string
}

/** The photos chosen in the grid, and the range that Shift extends. */
export class ChosenPhotos {
  constructor(
    readonly ids: ReadonlySet<string>,
    /** Null when nothing was clicked since the selection was cleared. */
    readonly lastRange: PhotoRange | null = null,
  ) {}

  toggle(photoId: string): ChosenPhotos {
    return new ChosenPhotos(toggleId(this.ids, photoId), { startId: photoId, endId: photoId })
  }

  selectTo(photoIds: PhotoIds, photoId: string): ChosenPhotos {
    const listedLastId = photoIds.find((id) => id === this.lastRange?.endId)
    const fromId = listedLastId ?? findNearestSelected(photoIds, this.ids, photoId)
    const ids = new Set([...this.ids, ...getRange(photoIds, fromId, photoId)])
    return new ChosenPhotos(ids, { startId: fromId, endId: photoId })
  }

  moveRangeEnd(photoIds: PhotoIds, fromId: string, toId: string): ChosenPhotos {
    const startId = this.findRangeStart(photoIds, fromId)
    const oldIds = new Set(getRange(photoIds, startId, fromId))
    const others = [...this.ids].filter((id) => !oldIds.has(id))
    const ids = new Set([...others, ...getRange(photoIds, startId, toId)])
    return new ChosenPhotos(ids, { startId, endId: toId })
  }

  /** The start of the last range when it ends at the photo, or else the photo itself. */
  private findRangeStart(photoIds: PhotoIds, endId: string): string {
    if (this.lastRange?.endId !== endId) return endId
    return photoIds.find((id) => id === this.lastRange?.startId) ?? endId
  }
}

function toggleId(selectedIds: ReadonlySet<string>, photoId: string): Set<string> {
  const others = [...selectedIds].filter((id) => id !== photoId)
  return new Set(selectedIds.has(photoId) ? others : [...others, photoId])
}

/** Where a range starts when the last click is unknown, as after viewing a photo. */
function findNearestSelected(
  photoIds: readonly string[],
  selectedIds: ReadonlySet<string>,
  photoId: string,
): string {
  const index = photoIds.indexOf(photoId)
  const distances = photoIds.flatMap((id, place) =>
    selectedIds.has(id) ? [{ id, distance: Math.abs(place - index) }] : [],
  )
  return distances.sort((one, other) => one.distance - other.distance)[0]?.id ?? photoId
}

/** From one photo to the other, whichever comes first. */
function getRange(photoIds: readonly string[], fromId: string, toId: string): readonly string[] {
  const ends = [fromId, toId].map((id) => photoIds.indexOf(id))
  return photoIds.slice(Math.min(...ends), Math.max(...ends) + 1)
}
