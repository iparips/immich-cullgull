import type { PhotoMarks } from '../../../culling'
import type { MoveOutcome } from '../../../wire/models/move-outcome'
import type { UndoRequest } from '../../../wire/models/move-requests'

/** What one press moved, and which of the archived photos lost a cull by it. */
export class PhotoMove implements UndoRequest {
  constructor(
    readonly trashedIds: readonly string[],
    readonly archivedIds: readonly string[],
    readonly culledIds: readonly string[],
  ) {}

  /** Null when nothing moved. Takes the marks from before the photos left the album. */
  static build({ trashedIds, archivedIds }: MoveOutcome, marks: PhotoMarks): PhotoMove | null {
    if (trashedIds.length + archivedIds.length === 0) return null
    return new PhotoMove(
      trashedIds,
      archivedIds,
      archivedIds.filter((id) => marks.culledIds.has(id)),
    )
  }
}
