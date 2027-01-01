import type { CameraDetails } from '../immich/models/camera-details'
import { FoundGroup } from '../immich/models/found-group'
import type { FoundPhoto } from '../immich/models/found-photo'

/** Nothing is known of it, unless given. */
export function aCamera(fields: Partial<CameraDetails> = {}): CameraDetails {
  return {
    make: null,
    model: null,
    lensModel: null,
    fNumber: null,
    exposureTime: null,
    iso: null,
    focalLength: null,
    ...fields,
  }
}

export function aFoundPhoto(fields: Partial<FoundPhoto> = {}): FoundPhoto {
  return {
    assetId: 'photo-1',
    fileName: 'IMG_0001.jpg',
    isEdited: false,
    pictureVersion: 'AAAA',
    camera: aCamera(),
    otherTags: [],
    ...fields,
  }
}

/** Its tag's ID follows its name, unless given. */
export function aFoundGroup(fields: Partial<FoundGroup> = {}): FoundGroup {
  const { tagName = 'cullgull/2026-12/trams', photos = [aFoundPhoto()], videoCount = 0 } = fields
  return new FoundGroup(fields.tagId ?? `id of ${tagName}`, tagName, photos, videoCount)
}
