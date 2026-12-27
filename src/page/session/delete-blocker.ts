import type { CullSession } from './cull-session'

interface PlannedDelete {
  photoCount: number
  /** Null when deleting needs no keeper. */
  keeperCount: number | null
}

export class DeleteBlocker {
  /** Why nothing may be deleted yet, or null when it may. */
  static findReason(
    session: CullSession,
    { photoCount, keeperCount }: PlannedDelete,
  ): string | null {
    const reasons: [boolean, string][] = [
      [session.isTrashing, 'Moving photos to or from the trash'],
      [!session.isTrashOn, "Immich's trash is off"],
      [keeperCount === 0, 'Pick a photo to keep first'],
      [photoCount === 0, 'Nothing to delete'],
      [session.hasUnsavedMarks, 'Saving picks and culls'],
      [session.otherAlbumNames === null, 'Checking other albums'],
    ]
    return reasons.find(([isBlocking]) => isBlocking)?.[1] ?? null
  }
}
