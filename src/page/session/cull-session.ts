import type { CullState } from '../../culling'
import type { AlbumSummary } from '../../wire/models/album-summary'
import type { OtherAlbumNames } from '../../wire/models/other-album-names'
import type { ToggledMark } from '../../wire/models/photo-mark'
import type { UndoHistory } from './moves/undo-history'

export interface SessionContents {
  state: CullState
  /** Null while still being read. */
  otherAlbumNames: OtherAlbumNames | null
  hasUnsavedMarks: boolean
  isTrashOn: boolean
  hasMistralKey: boolean
  /** True while photos move, or move back. Every change but adding to an album is ignored meanwhile. */
  isMoving: boolean
  fullSizePixelBudget: number
  message: string | null
  history: UndoHistory
}

/** One open album and every change the page can make to it. */
export interface CullSession extends SessionContents {
  /** Adds the mark, or takes it off a photo that has it. */
  toggleMark(photoId: string, mark: ToggledMark): Promise<void>
  /** Culls these photos, as one step to undo. */
  cull(photoIds: readonly string[]): Promise<void>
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
  /** Archives these photos, whatever their marks. True when all of them were. */
  archivePhotos(photoIds: readonly string[]): Promise<boolean>
  /** Takes back the latest cull, delete or archive. Photos return with their marks. */
  undo(): Promise<void>
  addToAlbum(photoIds: readonly string[], album: Pick<AlbumSummary, 'id' | 'name'>): Promise<void>
  /** Makes the album with the photos in it. */
  addToNewAlbum(photoIds: readonly string[], name: string): Promise<void>
}
