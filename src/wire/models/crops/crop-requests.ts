import type { Photo } from '../photo'
import type { PhotoMark } from '../photo-mark'
import type { CropFrameValues } from './crop-start'
import type { PhotoEdit } from './photo-edit'

export interface CropRequest {
  frame: CropFrameValues
  /** What the page shows for the photo. */
  mark: PhotoMark
}

/** What to send to take a crop back. */
export type CropUndoRequest = { kind: 'edit'; edits: readonly PhotoEdit[] }

export interface CropOutcome {
  /** As Immich now has it. */
  photo: Photo
  undo: CropUndoRequest
  /** What was left undone, or null. */
  failure: string | null
}

export type UndoneCrop = Pick<CropOutcome, 'photo' | 'failure'>
