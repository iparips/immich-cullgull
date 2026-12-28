import type { CullSession } from '../session/cull-session'

export class GroupOpener {
  /** Selects the group and passes its ID on. Does nothing with no group, or while photos move. */
  static open(
    session: CullSession,
    groupIndex: number | null,
    onCompare: (groupId: string) => void,
  ): void {
    if (groupIndex === null || session.isMoving) return
    const { id } = session.state.groups[groupIndex]
    session.update((state) => state.selectGroup(id))
    onCompare(id)
  }
}
