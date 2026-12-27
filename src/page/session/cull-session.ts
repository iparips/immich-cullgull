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
  /** Picks a photo it makes a favourite. */
  toggleFavourite(photoId: string): Promise<void>
  update(changeFn: (state: CullState) => CullState): void
  moveOn(): Promise<void>
  /** Trashes all of the current group but its picks and the marked, then closes it if all moved. */
  trashGroupUnpicked(): Promise<void>
  /**
   * Trashes those of these photos neither picked nor marked to archive. True when every photo
   * asked for was moved.
   */
  trashUnpicked(photoIds: readonly string[]): Promise<boolean>
  /** Trashes those of these photos that are culled. */
  trashCulled(photoIds: readonly string[]): Promise<void>
  /** Archives those of these photos marked for it. */
  archiveMarked(photoIds: readonly string[]): Promise<void>
  /** Archives these photos, whatever their marks. */
  archivePhotos(photoIds: readonly string[]): Promise<void>
  /** Takes back what the last press moved, marks included. */
  undo(): Promise<void>
}
