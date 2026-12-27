import type { PhotoMark } from '../wire/models/photo-mark'

interface MarkedIds {
  pickedIds?: Iterable<string>
  culledIds?: Iterable<string>
  archivedIds?: Iterable<string>
}

/** Which photos are picked, culled and archived. Each photo is in one of the sets at most. */
export class PhotoMarks {
  constructor(
    readonly pickedIds: ReadonlySet<string>,
    readonly culledIds: ReadonlySet<string>,
    readonly archivedIds: ReadonlySet<string>,
  ) {}

  static build({ pickedIds, culledIds, archivedIds }: MarkedIds = {}): PhotoMarks {
    return new PhotoMarks(new Set(pickedIds), new Set(culledIds), new Set(archivedIds))
  }

  setMark(photoId: string, mark: PhotoMark): PhotoMarks {
    const others = this.remove([photoId])
    const change = (ids: ReadonlySet<string>, isMarked: boolean) =>
      isMarked ? new Set([...ids, photoId]) : ids
    return new PhotoMarks(
      change(others.pickedIds, mark === 'picked'),
      change(others.culledIds, mark === 'culled'),
      change(others.archivedIds, mark === 'archived'),
    )
  }

  remove(photoIds: readonly string[]): PhotoMarks {
    const removedIds = new Set(photoIds)
    const keepOthers = (ids: ReadonlySet<string>) =>
      new Set([...ids].filter((id) => !removedIds.has(id)))
    return new PhotoMarks(
      keepOthers(this.pickedIds),
      keepOthers(this.culledIds),
      keepOthers(this.archivedIds),
    )
  }
}
