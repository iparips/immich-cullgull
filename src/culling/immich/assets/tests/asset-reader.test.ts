// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aFakeSender } from '../../../../shared/testUtils/fake-immich'
import { AssetReader } from '../asset-reader'

const SHOWN_EXIF = {
  make: 'Acme',
  model: 'One',
  lensModel: 'Wide 24mm',
  fNumber: 1.8,
  focalLength: 24,
  iso: 100,
  exposureTime: '1/250',
  latitude: -33.5,
  longitude: 151.25,
  description: 'A beach',
  rating: 4,
  timeZone: 'UTC+10',
}
const EXIF = {
  ...SHOWN_EXIF,
  exifImageWidth: 4000,
  exifImageHeight: 3000,
  orientation: '1',
  projectionType: null,
}
const ASSET = {
  id: 'photo-1',
  originalFileName: 'IMG_0001.jpg',
  originalMimeType: 'image/jpeg',
  type: 'IMAGE',
  fileCreatedAt: '2026-05-01T10:00:00.000Z',
  localDateTime: '2026-05-01T20:00:00.000Z',
  thumbhash: 'hash',
  ownerId: 'user-1',
  isArchived: true,
  tags: [{ value: 'places/coast' }],
  updatedAt: '2026-05-02T10:00:00.000Z',
  width: 2000,
  height: 1000,
  isFavorite: true,
  isEdited: true,
  livePhotoVideoId: null,
  exifInfo: EXIF,
}

describe('AssetReader', () => {
  describe('read', () => {
    let fake: ReturnType<typeof aFakeSender>
    const read = (changes: object = {}, exif: object = {}) => {
      fake.sendJson.mockResolvedValue({ ...ASSET, ...changes, exifInfo: { ...EXIF, ...exif } })
      return new AssetReader(fake.sender).read('photo-1')
    }

    beforeEach(() => {
      fake = aFakeSender()
    })

    it('returns every detail of a photo', async () => {
      const { photo, ...details } = await read()

      expect(fake.sendJson.mock.calls).toEqual([['GET', '/api/assets/photo-1']])
      expect(photo).toMatchObject({ id: 'photo-1', pictureVersion: ASSET.updatedAt, width: 2000 })
      expect(details).toEqual({
        wholeSize: { width: 4000, height: 3000 },
        updatedAt: ASSET.updatedAt,
        isLivePhoto: false,
        isArchived: true,
        isReady: true,
        ownerId: 'user-1',
        isUncroppable: false,
        localTakenAt: '2026-05-01T20:00:00.000Z',
        exif: SHOWN_EXIF,
        tags: ['places/coast'],
      })
    })

    it('swaps the sides of wholeSize for a photo that lies on its side', async () => {
      const { wholeSize } = await read({}, { orientation: '6' })

      expect(wholeSize).toEqual({ width: 3000, height: 4000 })
    })

    it('gives wholeSize as null when Immich has no size', async () => {
      const { wholeSize } = await read({}, { exifImageWidth: null })

      expect(wholeSize).toBeNull()
    })

    it.each([
      ['a GIF', { originalMimeType: 'image/gif' }, {}],
      ['a drawing', { originalMimeType: 'image/svg+xml' }, {}],
      ['a 360 degree photo', {}, { projectionType: 'EQUIRECTANGULAR' }],
      ['a 360 degree file', { originalFileName: 'IMG_1.INSP' }, {}],
    ])('takes %s as uncroppable', async (_, changes, exif) => {
      expect((await read(changes, exif)).isUncroppable).toBe(true)
    })

    it('is not ready without a thumbhash, and has no tags when Immich gives none', async () => {
      const { isReady, tags } = await read({ thumbhash: null, tags: undefined })

      expect(isReady).toBe(false)
      expect(tags).toEqual([])
    })

    it('takes a photo with a video as a live photo', async () => {
      expect((await read({ livePhotoVideoId: 'video-1' })).isLivePhoto).toBe(true)
    })
  })
})
