import type { Photo } from '../../shared/wire/models/photo'

export type PhotoOrder = 'oldest' | 'newest'

export class PhotoSorter {
  static sort(photos: readonly Photo[], order: PhotoOrder): Photo[] {
    const oldestFirst = photos.toSorted(
      (a, b) => Date.parse(a.takenAt) - Date.parse(b.takenAt) || a.id.localeCompare(b.id),
    )
    return order === 'oldest' ? oldestFirst : oldestFirst.reverse()
  }

  /** The year where the browser is, since a photo does not say where it was taken. */
  static getYear({ takenAt }: Photo): number {
    return new Date(takenAt).getFullYear()
  }
}
