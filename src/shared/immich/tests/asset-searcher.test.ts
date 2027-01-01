// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { AssetSearcher } from '../asset-searcher'
import { aFakeSender } from '../../testUtils/fake-immich'

const anAsset = (fields: object = {}) => ({
  id: 'photo-1',
  originalFileName: 'IMG_0001.jpg',
  fileCreatedAt: '2026-05-01T10:00:00.000Z',
  updatedAt: '2026-05-02T10:00:00.000Z',
  width: 4000,
  height: 3000,
  type: 'IMAGE',
  thumbhash: 'AAAAAAA=',
  isEdited: false,
  isFavorite: true,
  ...fields,
})
const expectedPhoto = {
  id: 'photo-1',
  fileName: 'IMG_0001.jpg',
  takenAt: '2026-05-01T10:00:00.000Z',
  width: 4000,
  height: 3000,
  fileSizeBytes: null,
  hasCameraDetails: false,
  thumbhash: 'AAAAAAA=',
  isVideo: false,
  isEdited: false,
  isFavourite: true,
  pictureVersion: null,
}
const aPage = (items: object[], nextCursor: string | null = null) => ({
  assets: { items, nextCursor },
})
const filter = { albumIds: { any: ['album-1'] } }

describe('AssetSearcher', () => {
  describe('findPhotos', () => {
    it('returns the photos, having asked for untrashed ones only, when there is one page', async () => {
      const { sender, sendJson } = aFakeSender()
      sendJson.mockResolvedValue(aPage([anAsset()]))

      const photos = await new AssetSearcher(sender).findPhotos(filter)

      expect(sendJson).toHaveBeenCalledWith('POST', '/api/search/metadata', {
        filter: { albumIds: { any: ['album-1'] }, trashedAt: { eq: null } },
        withExif: false,
        size: 1000,
        cursor: undefined,
      })
      expect(photos).toEqual([expectedPhoto])
    })

    it('asks for file sizes, and returns them, when they are wanted', async () => {
      const { sender, sendJson } = aFakeSender()
      sendJson.mockResolvedValue(aPage([anAsset({ exifInfo: { fileSizeInByte: 4_213_554 } })]))

      const photos = await new AssetSearcher(sender).findPhotos(filter, true)

      expect(sendJson.mock.calls[0][2]).toMatchObject({ withExif: true })
      expect(photos).toEqual([{ ...expectedPhoto, fileSizeBytes: 4_213_554 }])
    })

    it.each([
      ['a make', { make: 'Any', model: null }, true],
      ['a model', { make: null, model: 'Any' }, true],
      ['neither', { make: null, model: null }, false],
    ])('sets hasCameraDetails from a file with %s', async (_, exifInfo, expected) => {
      const { sender, sendJson } = aFakeSender()
      sendJson.mockResolvedValue(aPage([anAsset({ exifInfo })]))

      const [photo] = await new AssetSearcher(sender).findPhotos(filter, true)

      expect(photo.hasCameraDetails).toBe(expected)
    })

    it("sends each cursor on and returns every page's photos in order when there are several", async () => {
      const { sender, sendJson } = aFakeSender()
      sendJson
        .mockResolvedValueOnce(aPage([anAsset({ id: 'a' })], 'cursor-2'))
        .mockResolvedValueOnce(aPage([anAsset({ id: 'b' })], 'cursor-3'))
        .mockResolvedValueOnce(aPage([anAsset({ id: 'c' })]))

      const photos = await new AssetSearcher(sender).findPhotos(filter)

      const cursors = sendJson.mock.calls.map(([, , body]) => (body as { cursor?: string }).cursor)
      expect(cursors).toEqual([undefined, 'cursor-2', 'cursor-3'])
      expect(photos.map(({ id }) => id)).toEqual(['a', 'b', 'c'])
    })

    it('sets isVideo and isEdited for a video and an edited photo', async () => {
      const { sender, sendJson } = aFakeSender()
      sendJson.mockResolvedValue(aPage([anAsset({ type: 'VIDEO' }), anAsset({ isEdited: true })]))

      const photos = await new AssetSearcher(sender).findPhotos(filter)

      expect(photos.map(({ isVideo, isEdited }) => [isVideo, isEdited])).toEqual([
        [true, false],
        [false, true],
      ])
    })

    it("gives an edited photo the time of its last change as its picture's version", async () => {
      const { sender, sendJson } = aFakeSender()
      sendJson.mockResolvedValue(aPage([anAsset({ isEdited: true })]))

      const [photo] = await new AssetSearcher(sender).findPhotos(filter)

      expect(photo.pictureVersion).toBe('2026-05-02T10:00:00.000Z')
    })

    it('gives a square shape to a photo whose size Immich does not know', async () => {
      const { sender, sendJson } = aFakeSender()
      sendJson.mockResolvedValue(aPage([anAsset({ width: null, height: null })]))

      const [photo] = await new AssetSearcher(sender).findPhotos(filter)

      expect([photo.width, photo.height]).toEqual([1, 1])
    })
  })

  describe('findAssets', () => {
    it('returns each asset as Immich gave it, with every camera detail', async () => {
      const { sender, sendJson } = aFakeSender()
      const asset = anAsset({
        exifInfo: { make: 'Any', model: null, lensModel: 'Any 35mm', iso: 200 },
      })
      sendJson.mockResolvedValue(aPage([asset]))

      const assets = await new AssetSearcher(sender).findAssets(filter, true)

      expect(assets).toEqual([asset])
    })
  })
})
