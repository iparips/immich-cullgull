import type { CullState } from '../../culling'
import type { OtherAlbumNames } from '../../wire/models/other-album-names'
import type { ToggledMark } from '../../wire/models/photo-mark'
import type { LastMove } from './moves/last-move'

export interface SessionContents {
  state: CullState
  /** Null while still being read. */
  otherAlbumNames: OtherAlbumNames | null
  hasUnsavedMarks: boolean
  isTrashOn: boolean
  /** True while photos move, or move back. Every change is ignored meanwhile. */
  isMoving: boolean
  fullSizePixelBudget: number
  message: string | null
  /** What the last press moved, until it is undone. */
  lastMove: LastMove | null
}

/** One open album and every change the page can make to it. */
export interface CullSession extends SessionContents {
  /** Adds the mark, or takes it off a photo that has it. */
  toggleMark(photoId: string, mark: ToggledMark): Promise<void>
  update(changeFn: (state: CullState) => CullState): void
  moveOn(): Promise<void>
  /** Archives and trashes what the marks in the current group say, then moves on. */
  finishGroup(): Promise<void>
  /** The same for photos compared without a group. */
  finishPhotos(photoIds: readonly string[]): Promise<void>
  /** Trashes those of these photos neither picked nor marked to archive. */
  trashUnpicked(photoIds: readonly string[]): Promise<void>
  trashCulled(): Promise<void>
  /** Archives every photo marked for it, whatever the year. */
  archiveMarked(): Promise<void>
  /** Archives these photos, whatever their marks. */
  archivePhotos(photoIds: readonly string[]): Promise<void>
  /** Takes back what the last press moved, marks included. */
  undo(): Promise<void>
}
