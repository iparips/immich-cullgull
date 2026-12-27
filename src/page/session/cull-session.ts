import type { CullState } from '../../culling'
import type { OtherAlbumNames } from '../../wire/models/other-album-names'

export interface SessionContents {
  state: CullState
  /** Null while still being read. */
  otherAlbumNames: OtherAlbumNames | null
  hasUnsavedPicks: boolean
  isTrashOn: boolean
  /** While true, every change is ignored. */
  isTrashing: boolean
  fullSizePixelBudget: number
  message: string | null
}

/** One open album and every change the page can make to it. */
export interface CullSession extends SessionContents {
  setPicked(photoId: string, isPicked: boolean): Promise<void>
  update(changeFn: (state: CullState) => CullState): void
  moveOn(): Promise<void>
  trashRestOfGroup(): Promise<void>
  trashSelection(photoIds: string[]): Promise<void>
}
