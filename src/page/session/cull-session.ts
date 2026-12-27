import type { CullState } from '../../culling'
import type { OtherAlbumNames } from '../../wire/models/other-album-names'
import type { ToggledMark } from '../../wire/models/photo-mark'

export interface SessionContents {
  state: CullState
  /** Null while still being read. */
  otherAlbumNames: OtherAlbumNames | null
  hasUnsavedMarks: boolean
  isTrashOn: boolean
  /** True while photos move to or from the trash. Every change is ignored meanwhile. */
  isMoving: boolean
  fullSizePixelBudget: number
  message: string | null
  /** What the last delete moved, until it is undone. */
  trashedIds: readonly string[]
}

/** One open album and every change the page can make to it. */
export interface CullSession extends SessionContents {
  /** Adds the mark, or takes it off a photo that has it. */
  toggleMark(photoId: string, mark: ToggledMark): Promise<void>
  update(changeFn: (state: CullState) => CullState): void
  moveOn(): Promise<void>
  /** Trashes the unpicked photos in the current group. */
  finishGroup(): Promise<void>
  /** Trashes the unpicked among these photos. */
  trashUnpicked(photoIds: readonly string[]): Promise<void>
  trashCulled(): Promise<void>
  /** Restores what the last delete moved. */
  undo(): Promise<void>
}
