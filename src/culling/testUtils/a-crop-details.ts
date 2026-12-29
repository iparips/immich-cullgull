import type { AssetDetails, AssetExif } from '../immich/models/asset-details'
import { aPhoto } from '../../shared/testUtils/a-photo'

/** The exif of a photo that says nothing but its time zone. */
export function aCropExif(fields: Partial<AssetExif> = {}): AssetExif {
  return {
    make: null,
    model: null,
    lensModel: null,
    fNumber: null,
    focalLength: null,
    iso: null,
    exposureTime: null,
    latitude: null,
    longitude: null,
    description: null,
    rating: null,
    timeZone: 'UTC+10',
    ...fields,
  }
}

/** The details of a landscape photo that was never edited. */
export function aCropDetails(fields: Partial<AssetDetails> = {}): AssetDetails {
  return {
    photo: aPhoto(),
    wholeSize: { width: 4000, height: 3000 },
    updatedAt: '2026-05-01T10:00:00.000Z',
    isLivePhoto: false,
    isArchived: false,
    isTrashed: false,
    isReady: true,
    ownerId: 'user-1',
    isUncroppable: false,
    localTakenAt: '2026-05-01T20:00:00.000Z',
    exif: aCropExif(),
    tags: [],
    ...fields,
  }
}
