import type { GroupRest } from '../../../culling'

/** What the button that finishes the photos being compared says it will do. */
export class FinishLabel {
  static describe(rest: GroupRest): string {
    const { trashIds, archiveIds } = rest.buildMarksRequest()
    if (!rest.hasMarks()) return 'Delete the rest'
    if (archiveIds.length > 0 && trashIds.length === 0)
      return `Archive the ${archiveIds.length} marked`
    return rest.keeperIds.length > 0
      ? FinishLabel.describeRest(rest)
      : FinishLabel.describeMarked(trashIds.length, archiveIds.length)
  }

  private static describeRest({ photoIds, culledIds, toArchiveIds }: GroupRest): string {
    const culled = culledIds.length > 0 ? `, ${culledIds.length} culled` : ''
    const counts = `(${photoIds.length}${culled})`
    return toArchiveIds.length > 0
      ? `Archive ${toArchiveIds.length}, delete the rest ${counts}`
      : `Delete the rest ${counts}`
  }

  private static describeMarked(trashCount: number, archiveCount: number): string {
    return archiveCount > 0
      ? `Archive ${archiveCount} and delete ${trashCount} marked`
      : `Delete the ${trashCount} culled`
  }
}
