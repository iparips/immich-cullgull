import type { CullSession } from '../session/cull-session'

export class GroupOpener {
  /** Passes on the group's ID. Does nothing with no group, or while photos move. */
  static open(
    session: CullSession,
    groupIndex: number | null,
    onCompare: (groupId: string) => void,
  ): void {
    if (groupIndex === null || session.isMoving) return
    onCompare(session.state.groups[groupIndex].id)
  }
}
