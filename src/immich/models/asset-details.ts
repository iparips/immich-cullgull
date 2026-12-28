import type { PictureSize } from '../../wire/models/crops/crop-start'
import type { Photo } from '../../wire/models/photo'

export interface AssetDetails {
  photo: Photo
  /** Before any edit, upright as its file says. Null when Immich could not read it. */
  wholeSize: PictureSize | null
  updatedAt: string
  isLivePhoto: boolean
  /** An animation, a drawing or a 360 degree photo. */
  isUncroppable: boolean
}
