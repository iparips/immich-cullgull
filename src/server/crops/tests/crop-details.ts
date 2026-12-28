import type { AssetDetails } from '../../../immich/models/asset-details'
import { aPhoto } from '../../../testUtils/a-photo'

/** The details of a landscape photo that was never edited. */
export function aCropDetails(fields: Partial<AssetDetails> = {}): AssetDetails {
  return {
    photo: aPhoto(),
    wholeSize: { width: 4000, height: 3000 },
    updatedAt: '2026-05-01T10:00:00.000Z',
    isLivePhoto: false,
    isUncroppable: false,
    ...fields,
  }
}
