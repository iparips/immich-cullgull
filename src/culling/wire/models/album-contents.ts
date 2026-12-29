import type { Photo } from '../../../shared/wire/models/photo'

export interface AlbumContents {
  photos: Photo[]
  pickedIds: string[]
  culledIds: string[]
  lookedAtIds: string[]
  isTrashOn: boolean
  /** Whether screenshots can be read. */
  hasMistralKey: boolean
  /** How many pixels of full-size photos the page may hold open at once. */
  fullSizePixelBudget: number
}
