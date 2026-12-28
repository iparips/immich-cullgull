import type { WeeklyPicks } from '../../../wire/models/weekly-picks'

/** Says what was left out of the list, and what of it is not deleted. */
export class PicksReport {
  static describe(weeklyPicks: WeeklyPicks, keptCount: number): string[] {
    const { picks, quotes, nothingFoundIds, unusableIds, isMerged } = weeklyPicks
    const [nothingCount, unusableCount] = [nothingFoundIds.length, unusableIds.length]
    const listedCount = [...picks, ...quotes].flatMap(({ photoIds }) => photoIds).length
    const ofAll = `of ${listedCount + nothingCount + unusableCount} screenshots`
    const lines = [
      listedCount === 0 && 'Nothing found in any of the screenshots.',
      listedCount > 0 &&
        nothingCount > 0 &&
        `Nothing found in ${nothingCount} ${ofAll}. These stay in the grid.`,
      unusableCount > 0 &&
        `The answer for ${unusableCount} ${ofAll} could not be used. These stay in the grid, to send again.`,
      keptCount > 0 &&
        `Picked or marked to archive: ${keptCount} ${ofAll}. These stay in the grid.`,
      !isMerged && 'Repeats could not be checked, so one thing may be listed twice.',
    ]
    return lines.filter((line) => line !== false)
  }
}
