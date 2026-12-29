import type { NamedAlbum } from '../../../../shared/wire/models/album-summary'
import type { Photo } from '../../../../shared/wire/models/photo'
import type { PhotoMark } from '../photo-mark'
import type { CropFrameValues } from './crop-start'
import type { PhotoEdit } from './photo-edit'

export interface CropRequest {
  frame: CropFrameValues
  /** What the page shows for the photo. */
  mark: PhotoMark
}

export interface ReplacedOriginal {
  photoId: string
  /** Those the new photo joined, which the original left. */
  albums: readonly NamedAlbum[]
  isFavourite: boolean
  mark: PhotoMark
}

/** What to send to take a crop back. */
export type CropUndoRequest =
  | { kind: 'edit'; edits: readonly PhotoEdit[] }
  | { kind: 'replacement'; original: ReplacedOriginal }

export interface CropOutcome {
  /** As Immich now has it. Its ID is another one when the crop made a new photo. */
  photo: Photo
  undo: CropUndoRequest
  /** What was left undone, or null. */
  failure: string | null
}

export type UndoneCrop = Pick<CropOutcome, 'photo' | 'failure'>
