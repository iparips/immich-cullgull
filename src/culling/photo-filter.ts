import type { Photo } from '../wire/models/photo'
import type { PhotoMarks } from './photo-marks'
import { PhotoSorter } from './photo-sorter'

export type MarkFilter = 'all' | 'unpicked' | 'culled' | 'picked'

const PASS_FNS: Record<MarkFilter, (photo: Photo, marks: PhotoMarks) => boolean> = {
  all: () => true,
  unpicked: ({ id }, { pickedIds }) => !pickedIds.has(id),
  culled: ({ id }, { culledIds }) => culledIds.has(id),
  picked: ({ id }, { pickedIds }) => pickedIds.has(id),
}

/** Which photos show. A photo must pass every part. */
export class PhotoFilter {
  constructor(
    readonly mark: MarkFilter = 'all',
    /** The only year shown, or null for every year. */
    readonly year: number | null = null,
  ) {}

  setMark(mark: MarkFilter): PhotoFilter {
    return new PhotoFilter(mark, this.year)
  }

  setYear(year: number | null): PhotoFilter {
    return new PhotoFilter(this.mark, year)
  }

  passesAll(): boolean {
    return this.mark === 'all' && this.year === null
  }

  passes(photo: Photo, marks: PhotoMarks): boolean {
    return PASS_FNS[this.mark](photo, marks) && this.isOfYear(photo)
  }

  private isOfYear(photo: Photo): boolean {
    return this.year === null || PhotoSorter.getYear(photo) === this.year
  }
}
