import type { Photo } from '../wire/models/photo'
import { PhotoGroup } from './photo-group'

export const DEFAULT_GAP_SECONDS = 10

const MS_PER_SECOND = 1000

export class TimeGrouper {
  /** Groups of two or more, each photo within the gap of the one before it. */
  static group(photos: readonly Photo[], gapSeconds: number): PhotoGroup[] {
    const sorted = photos.toSorted((a, b) => TimeGrouper.getGapMs(b, a))
    const startIndexes = sorted.flatMap((photo, index) => {
      const isStart =
        index === 0 || TimeGrouper.getGapMs(sorted[index - 1], photo) > gapSeconds * MS_PER_SECOND
      return isStart ? [index] : []
    })
    return startIndexes
      .map((start, index) => sorted.slice(start, startIndexes[index + 1]))
      .filter((run) => run.length > 1)
      .map(
        (run) =>
          new PhotoGroup(
            run.map(({ id }) => id),
            new Set(),
            false,
          ),
      )
  }

  private static getGapMs(earlier: Photo, later: Photo): number {
    return Date.parse(later.takenAt) - Date.parse(earlier.takenAt)
  }
}
