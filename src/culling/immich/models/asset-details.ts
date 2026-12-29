import type { PictureSize } from '../../wire/models/crops/crop-start'
import type { Photo } from '../../../shared/wire/models/photo'

/** As Immich shows them, with the changes made there. */
export interface AssetExif {
  make: string | null
  model: string | null
  lensModel: string | null
  fNumber: number | null
  focalLength: number | null
  iso: number | null
  exposureTime: string | null
  latitude: number | null
  longitude: number | null
  description: string | null
  rating: number | null
  /** Null when Immich does not know it. */
  timeZone: string | null
}

export interface AssetDetails {
  photo: Photo
  /** Before any edit, upright as its file says. Null when Immich could not read it. */
  wholeSize: PictureSize | null
  updatedAt: string
  isLivePhoto: boolean
  isArchived: boolean
  isTrashed: boolean
  /** False until Immich has read the file and drawn its pictures. */
  isReady: boolean
  ownerId: string
  /** An animation, a drawing or a 360 degree photo. */
  isUncroppable: boolean
  /** The local time where it was taken, written as if it were UTC. */
  localTakenAt: string
  exif: AssetExif
  /** With their parents, such as places/coast. */
  tags: readonly string[]
}
