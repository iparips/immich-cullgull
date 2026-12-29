import type { CullState } from '../../rules'
import type { CropFrameValues } from '../../wire/models/crops/crop-start'
import type { NamedAlbum } from '../../../shared/wire/models/album-summary'
import type { OtherAlbumsByPhoto } from '../../wire/models/other-albums'
import type { ToggledMark } from '../../wire/models/photo-mark'
import type { CropStep } from './crops/crop-step'
import type { ReplacedPhotos } from './crops/replaced-photos'
import type { UndoHistory } from './undo/undo-history'

export interface SessionContents {
  state: CullState
  /** False until the album is read, and when it cannot be. */
  isAlbumRead: boolean
  /** Null while still being read, or when it could not be. */
  otherAlbums: OtherAlbumsByPhoto | null
  hasOtherAlbumsFailed: boolean
  /** By album ID, each album with a request under way. Another change to it is ignored meanwhile. */
  changingAlbums: ReadonlyMap<string, 'adding' | 'removing'>
  hasUnsavedMarks: boolean
  isTrashOn: boolean
  hasMistralKey: boolean
  /**
   * True while photos move, or move back, those of the open album included. Every change is ignored
   * meanwhile, but for those to other albums.
   */
  isMoving: boolean
  fullSizePixelBudget: number
  message: string | null
  history: UndoHistory
  /** Leads from the photos that crops replaced to those shown for them. */
  replacedPhotos: ReplacedPhotos
  /** The crops that made new photos, by the ID of the photo made. Kept in the browser. */
  earlierCrops: ReadonlyMap<string, CropStep>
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
  /** Marks the group looked at and drops it. */
  moveOn(groupId: string): Promise<void>
  /** Trashes all of the group but its picks and the marked, then closes it if all moved. */
  trashGroupUnpicked(groupId: string): Promise<void>
  /**
   * Trashes those of these photos not picked. True when every photo
   * asked for was moved.
   */
  trashUnpicked(photoIds: readonly string[]): Promise<boolean>
  /** Trashes those of these photos that are culled. */
  trashCulled(photoIds: readonly string[]): Promise<void>
  /** Archives these photos, whatever their marks. True when all of them were. */
  archivePhotos(photoIds: readonly string[]): Promise<boolean>
  /** Crops the photo, which another one may replace. Does nothing while the session is busy. */
  saveCrop(photoId: string, frame: CropFrameValues): Promise<void>
  /** Until the album is opened again, for a photo whose original cannot be read. */
  forgetEarlierCrop(photoId: string): void
  /** Takes back the latest cull, delete, archive, removal or crop. Photos return with their marks. */
  undo(): Promise<void>
  addToAlbum(photoIds: readonly string[], album: NamedAlbum): Promise<void>
  /** Returns the photos that came out, which are those to put back. */
  removeFromAlbum(photoIds: readonly string[], album: NamedAlbum): Promise<readonly string[]>
  /** Puts back photos taken out before, and takes them off the undo button. */
  putBackInAlbum(photoIds: readonly string[], album: NamedAlbum): Promise<void>
  /** Makes the album with the photos in it. */
  addToNewAlbum(photoIds: readonly string[], name: string): Promise<void>
}
