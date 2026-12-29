import type { Photo } from '../../../../../shared/wire/models/photo'
import { PhotoMonth } from './photo-month'

/** The photos the grid lists, in order, and the months they are shown under. */
export class GridListing {
  readonly photoIds: readonly string[]
  readonly monthStarts: readonly number[]

  constructor(
    readonly photos: readonly Photo[],
    readonly months: readonly PhotoMonth[],
  ) {
    this.photoIds = photos.map(({ id }) => id)
    this.monthStarts = months.map(({ start }) => start)
  }

  /** With no months unless they are asked for. */
  static build(photos: readonly Photo[], isByMonth: boolean): GridListing {
    return new GridListing(photos, isByMonth ? GridListing.findMonths(photos) : [])
  }

  /** Photos are in order of time, so each month is one run of them. */
  private static findMonths(photos: readonly Photo[]): PhotoMonth[] {
    const dates = photos.map(({ takenAt }) => new Date(takenAt))
    return dates.flatMap((date, index) =>
      index > 0 && GridListing.isSameMonth(date, dates[index - 1])
        ? []
        : [new PhotoMonth(index, GridListing.describe(date))],
    )
  }

  /** The month where the browser is, as the year is. */
  private static isSameMonth(a: Date, b: Date): boolean {
    return a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()
  }

  private static describe(date: Date): string {
    return date.toLocaleDateString('en-AU', { month: 'long', year: 'numeric' })
  }
}
