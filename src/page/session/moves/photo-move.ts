import type { PhotoMarks } from '../../../culling'
import type { MoveOutcome } from '../../../wire/models/move-outcome'
import type { UndoRequest } from '../../../wire/models/move-requests'

/** What one press moved, and which marks the archived photos lost by it. */
export class PhotoMove implements UndoRequest {
  constructor(
    readonly trashedIds: readonly string[],
    readonly archivedIds: readonly string[],
    readonly culledIds: readonly string[],
    readonly toArchiveIds: readonly string[],
  ) {}

  /** Null when nothing moved. Takes the marks from before the photos left the album. */
  static build({ trashedIds, archivedIds }: MoveOutcome, marks: PhotoMarks): PhotoMove | null {
    if (trashedIds.length + archivedIds.length === 0) return null
    return new PhotoMove(
      trashedIds,
      archivedIds,
      archivedIds.filter((id) => marks.culledIds.has(id)),
      archivedIds.filter((id) => marks.toArchiveIds.has(id)),
    )
  }
}
