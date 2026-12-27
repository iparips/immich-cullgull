import type { CullSession } from '../session/cull-session'

export class GroupOpener {
  /** Selects the group and passes its photos on. Does nothing with no group, or while photos move. */
  static open(
    session: CullSession,
    groupIndex: number | null,
    onCompare: (groupIds: readonly string[]) => void,
  ): void {
    if (groupIndex === null || session.isMoving) return
    session.update((state) => state.selectGroup(groupIndex))
    onCompare(session.state.groups[groupIndex].photoIds)
  }
}
