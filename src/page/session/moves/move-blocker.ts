import type { CullSession } from '../cull-session'

interface PlannedMove {
  trashCount: number
  archiveCount: number
  /** Why this button alone may not act, such as having no pick. */
  ownReason: string | null
}

export class MoveBlocker {
  /** Why nothing may be moved yet, or null when it may. Archiving waits for less than a delete. */
  static findReason(
    session: CullSession,
    { trashCount, archiveCount, ownReason }: PlannedMove,
  ): string | null {
    const isDelete = trashCount > 0
    const reasons: [boolean, string | null][] = [
      [session.isMoving, 'Moving photos'],
      [ownReason !== null, ownReason],
      [trashCount + archiveCount === 0, 'Nothing to delete or archive'],
      [isDelete && !session.isTrashOn, "Immich's trash is off"],
      [session.hasUnsavedMarks, 'Saving marks'],
      [isDelete && session.otherAlbumNames === null, 'Checking other albums'],
    ]
    return reasons.find(([isBlocking]) => isBlocking)?.[1] ?? null
  }
}
