import { FoundGroup } from '../immich/models/found-group'
import type { FoundPhoto } from '../immich/models/found-photo'

export function aFoundPhoto(fields: Partial<FoundPhoto> = {}): FoundPhoto {
  const unknown = { lensModel: null, fNumber: null, exposureTime: null, iso: null }
  return {
    assetId: 'photo-1',
    fileName: 'IMG_0001.jpg',
    isEdited: false,
    pictureVersion: 'AAAA',
    camera: { make: null, model: null, focalLength: null, ...unknown },
    otherTags: [],
    ...fields,
  }
}

/** Its tag's ID follows its name, unless given. */
export function aFoundGroup(fields: Partial<FoundGroup> = {}): FoundGroup {
  const { tagName = 'cullgull/2026-12/trams', photos = [aFoundPhoto()], videoCount = 0 } = fields
  return new FoundGroup(fields.tagId ?? `id of ${tagName}`, tagName, photos, videoCount)
}
