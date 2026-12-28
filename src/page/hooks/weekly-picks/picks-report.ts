import type { WeeklyPicks } from '../../../wire/models/weekly-picks'

interface ListCounts {
  /** How many are picked or marked to archive. */
  keptCount: number
  /** No longer among the weekly picks. */
  excludedCount: number
}

/** Says what gave nothing for the list, and what is not deleted. */
export class PicksReport {
  static describe(weeklyPicks: WeeklyPicks, counts: ListCounts): string[] {
    const { picks, quotes, nothingFoundIds, unusableIds, isMerged } = weeklyPicks
    const [nothingCount, unusableCount] = [nothingFoundIds.length, unusableIds.length]
    const listedCount = [...picks, ...quotes].flatMap(({ photoIds }) => photoIds).length
    const allCount = listedCount + nothingCount + unusableCount
    const ofAll = `of ${allCount} screenshots`
    const lines = [
      listedCount === 0 && allCount > 0 && 'Nothing found in any of the screenshots.',
      listedCount > 0 && nothingCount > 0 && `Nothing found in ${nothingCount} ${ofAll}.`,
      unusableCount > 0 &&
        `The answer for ${unusableCount} ${ofAll} could not be used. Exclude any you want to send again.`,
      ...PicksReport.describeStaying(counts, ofAll),
      !isMerged && 'Repeats could not be checked, so one thing may be listed twice.',
    ]
    return lines.filter((line) => line !== false)
  }

  /** Those that stay because of what the user did. */
  private static describeStaying(counts: ListCounts, ofAll: string): (string | false)[] {
    const { keptCount, excludedCount } = counts
    return [
      excludedCount > 0 && `Excluded: ${excludedCount}. These stay in the grid.`,
      keptCount > 0 &&
        `Picked or marked to archive: ${keptCount} ${ofAll}. These stay in the grid.`,
    ]
  }
}
