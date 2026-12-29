import type { Photo } from '../../shared/wire/models/photo'
import type { PhotoMarks } from './photo-marks'
import { PhotoSorter } from './photo-sorter'

export type MarkFilter = 'all' | 'unpicked' | 'culled' | 'picked' | 'starred' | 'starred-or-picked'

export type Orientation = 'landscape' | 'portrait'

const PASS_FNS: Record<MarkFilter, (photo: Photo, marks: PhotoMarks) => boolean> = {
  all: () => true,
  unpicked: ({ id }, { pickedIds }) => !pickedIds.has(id),
  culled: ({ id }, { culledIds }) => culledIds.has(id),
  picked: ({ id }, { pickedIds }) => pickedIds.has(id),
  starred: ({ isFavourite }) => isFavourite,
  'starred-or-picked': ({ id, isFavourite }, { pickedIds }) => isFavourite || pickedIds.has(id),
}

const isMarkFilter = (text: string | null): text is MarkFilter =>
  text !== null && Object.hasOwn(PASS_FNS, text)

/** Which photos show. A photo must pass every part. */
export class PhotoFilter {
  constructor(
    readonly mark: MarkFilter = 'all',
    /** The only year shown, or null for every year. */
    readonly year: number | null = null,
    /** Null for both, and for square photos. */
    readonly orientation: Orientation | null = null,
  ) {}

  /** Anything it does not know counts as no filter, as does a year that is not four digits. */
  static parse(mark: string | null, year: string | null, orientation: string | null): PhotoFilter {
    return new PhotoFilter(
      isMarkFilter(mark) ? mark : 'all',
      year !== null && /^\d{4}$/.test(year) ? Number(year) : null,
      orientation === 'landscape' || orientation === 'portrait' ? orientation : null,
    )
  }

  setMark(mark: MarkFilter): PhotoFilter {
    return new PhotoFilter(mark, this.year, this.orientation)
  }

  setYear(year: number | null): PhotoFilter {
    return new PhotoFilter(this.mark, year, this.orientation)
  }

  setOrientation(orientation: Orientation | null): PhotoFilter {
    return new PhotoFilter(this.mark, this.year, orientation)
  }

  passesAll(): boolean {
    return this.mark === 'all' && this.year === null && this.orientation === null
  }

  passes(photo: Photo, marks: PhotoMarks): boolean {
    return PASS_FNS[this.mark](photo, marks) && this.isOfYear(photo) && this.isOfOrientation(photo)
  }

  private isOfYear(photo: Photo): boolean {
    return this.year === null || PhotoSorter.getYear(photo) === this.year
  }

  private isOfOrientation({ width, height }: Photo): boolean {
    if (this.orientation === null) return true
    return this.orientation === 'landscape' ? width > height : height > width
  }
}
