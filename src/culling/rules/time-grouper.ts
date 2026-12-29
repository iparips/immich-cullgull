import type { Photo } from '../../shared/wire/models/photo'
import { LookGrouper } from './look-grouper'
import { PhotoGroup } from './photo-group'

export const DEFAULT_GAP_SECONDS = 10

const MS_PER_SECOND = 1000

export class TimeGrouper {
  /**
   * Groups of two or more, each photo within the gap of the one before it. Without camera details,
   * the time may only be when the file was saved, so those photos must look alike too.
   */
  static group(photos: readonly Photo[], gapSeconds: number): PhotoGroup[] {
    const timed = photos.filter(({ hasCameraDetails }) => hasCameraDetails)
    const untimed = photos.filter(({ hasCameraDetails }) => !hasCameraDetails)
    const runs = [
      ...TimeGrouper.findRuns(timed, gapSeconds),
      ...TimeGrouper.findRuns(untimed, gapSeconds).flatMap((run) => LookGrouper.group(run)),
    ]
    return runs
      .filter((run) => run.length > 1)
      .map((run) =>
        PhotoGroup.build(
          run.map(({ id }) => id),
          false,
        ),
      )
  }

  private static findRuns(photos: readonly Photo[], gapSeconds: number): Photo[][] {
    const sorted = photos.toSorted((a, b) => TimeGrouper.getGapMs(b, a))
    const startIndexes = sorted.flatMap((photo, index) => {
      const isStart =
        index === 0 || TimeGrouper.getGapMs(sorted[index - 1], photo) > gapSeconds * MS_PER_SECOND
      return isStart ? [index] : []
    })
    return startIndexes.map((start, index) => sorted.slice(start, startIndexes[index + 1]))
  }

  private static getGapMs(earlier: Photo, later: Photo): number {
    return Date.parse(later.takenAt) - Date.parse(earlier.takenAt)
  }
}
