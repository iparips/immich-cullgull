import type { Photo } from '../wire/models/photo'
import type { PhotoMark, ToggledMark } from '../wire/models/photo-mark'
import type { PhotoMarks } from './photo-marks'
import { type PhotoOrder, PhotoSorter } from './photo-sorter'

/** The unpicked leave out photos marked to archive too. */
export type MarkFilter = 'all' | 'unpicked' | 'picked' | 'culled'

export class CullAlbum {
  constructor(
    readonly photos: readonly Photo[],
    readonly marks: PhotoMarks,
    readonly lookedAtIds: ReadonlySet<string>,
    readonly order: PhotoOrder = 'oldest',
  ) {}

  get pickedIds(): ReadonlySet<string> {
    return this.marks.pickedIds
  }

  get culledIds(): ReadonlySet<string> {
    return this.marks.culledIds
  }

  get toArchiveIds(): ReadonlySet<string> {
    return this.marks.toArchiveIds
  }

  /** A favourite is picked before anyone has looked at it, so it is still offered beside the rest. */
  getPhotosToGroup(year: number | null = null): Photo[] {
    return this.getPhotosOf(year).filter(
      ({ id, isVideo, isFavourite }) =>
        !isVideo &&
        !this.lookedAtIds.has(id) &&
        !this.culledIds.has(id) &&
        !this.toArchiveIds.has(id) &&
        (isFavourite || !this.pickedIds.has(id)),
    )
  }

  /** Every photo when the year is null. */
  getPhotosOf(year: number | null): readonly Photo[] {
    if (year === null) return this.photos
    return this.photos.filter((photo) => PhotoSorter.getYear(photo) === year)
  }

  /** How many photos each year has, the latest year first. */
  getYearCounts(): Map<number, number> {
    const years = this.photos.map((photo) => PhotoSorter.getYear(photo))
    const counts = Map.groupBy(years, (year) => year)
    return new Map(
      [...counts].map(([year, all]) => [year, all.length] as const).toSorted(([a], [b]) => b - a),
    )
  }

  sortPhotos(order: PhotoOrder): CullAlbum {
    const photos = PhotoSorter.sort(this.photos, order)
    return new CullAlbum(photos, this.marks, this.lookedAtIds, order)
  }

  /** True for a photo that deleting the unpicked leaves alone. */
  isKept(photoId: string): boolean {
    return this.pickedIds.has(photoId) || this.toArchiveIds.has(photoId)
  }

  getMark(photoId: string): PhotoMark {
    if (this.pickedIds.has(photoId)) return 'picked'
    if (this.toArchiveIds.has(photoId)) return 'to-archive'
    return this.culledIds.has(photoId) ? 'culled' : 'none'
  }

  /** The mark, or what replaces it when the photo has it already. A favourite goes back to picked. */
  getToggledMark(photoId: string, mark: ToggledMark): PhotoMark {
    if (this.getMark(photoId) !== mark) return mark
    return mark !== 'picked' && this.isFavourite(photoId) ? 'picked' : 'none'
  }

  isFavourite(photoId: string): boolean {
    return this.photos.some((photo) => photo.id === photoId && photo.isFavourite)
  }

  /** The year's photos that pass the filter, with shownId among them whatever its mark. */
  getListedPhotos(
    filter: MarkFilter,
    shownId: string | null,
    year: number | null = null,
  ): readonly Photo[] {
    const photos = this.getPhotosOf(year)
    if (filter === 'all') return photos
    const passFns = {
      unpicked: (id: string) => !this.isKept(id),
      picked: (id: string) => this.pickedIds.has(id),
      culled: (id: string) => this.culledIds.has(id),
    }
    return photos.filter(({ id }) => id === shownId || passFns[filter](id))
  }

  setMark(photoId: string, mark: PhotoMark): CullAlbum {
    return new CullAlbum(
      this.photos,
      this.marks.setMark(photoId, mark),
      this.lookedAtIds,
      this.order,
    )
  }

  /** Leaves the marks alone. */
  setFavourite(photoId: string, isFavourite: boolean): CullAlbum {
    const photos = this.photos.map((photo) =>
      photo.id === photoId ? { ...photo, isFavourite } : photo,
    )
    return new CullAlbum(photos, this.marks, this.lookedAtIds, this.order)
  }

  markLookedAt(photoIds: readonly string[]): CullAlbum {
    const lookedAtIds = new Set([...this.lookedAtIds, ...photoIds])
    return new CullAlbum(this.photos, this.marks, lookedAtIds, this.order)
  }

  remove(photoIds: readonly string[]): CullAlbum {
    const removedIds = new Set(photoIds)
    return new CullAlbum(
      this.photos.filter(({ id }) => !removedIds.has(id)),
      this.marks.remove(photoIds),
      this.lookedAtIds,
      this.order,
    )
  }
}
