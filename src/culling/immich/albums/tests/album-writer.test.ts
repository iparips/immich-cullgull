// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { ImmichError } from '../../../../shared/immich'
import { aFakeSender } from '../../../../shared/testUtils/fake-immich'
import { AlbumWriter } from '../album-writer'

const CLOSED = 'The album is gone from Immich, or you may no longer add to it.'
const LOCKED = 'The album is gone from Immich, or you may no longer take photos out of it.'

describe('AlbumWriter', () => {
  let sendJson: ReturnType<typeof aFakeSender>['sendJson']
  let writer: AlbumWriter

  const failWith = (error: Error) => {
    sendJson.mockRejectedValue(error)
    return error
  }

  beforeEach(() => {
    const fakeSender = aFakeSender()
    sendJson = fakeSender.sendJson
    writer = new AlbumWriter(fakeSender.sender)
  })

  describe('addPhotos', () => {
    it("returns Immich's answer for each photo", async () => {
      const answers = [
        { id: 'a', success: true },
        { id: 'b', success: false, error: 'duplicate' },
      ]
      sendJson.mockResolvedValue(answers)

      const additions = await writer.addPhotos('album-1', ['a', 'b'])

      expect(sendJson.mock.calls).toEqual([
        ['PUT', '/api/albums/album-1/assets', { ids: ['a', 'b'] }],
      ])
      expect(additions).toEqual(answers)
    })

    it.each([
      [403, 'The API key lacks albumAsset.create.'],
      [400, CLOSED],
      [404, CLOSED],
    ])('explains the refusal and keeps the status when Immich answers %i', async (status, text) => {
      failWith(new ImmichError('Immich said no', status))

      await expect(writer.addPhotos('album-1', ['a'])).rejects.toEqual(
        new ImmichError(text, status),
      )
    })

    it('throws the same error when Immich answers with another status', async () => {
      const error = failWith(new ImmichError('Immich answered 500', 500))

      await expect(writer.addPhotos('album-1', ['a'])).rejects.toBe(error)
    })

    it('throws the same error when it did not come from Immich', async () => {
      const error = failWith(new Error('broken'))

      await expect(writer.addPhotos('album-1', ['a'])).rejects.toBe(error)
    })
  })

  describe('removePhotos', () => {
    it("returns Immich's answer for each photo", async () => {
      const answers = [
        { id: 'a', success: true },
        { id: 'b', success: false, error: 'not_found' },
      ]
      sendJson.mockResolvedValue(answers)

      const removals = await writer.removePhotos('album-1', ['a', 'b'])

      expect(sendJson.mock.calls).toEqual([
        ['DELETE', '/api/albums/album-1/assets', { ids: ['a', 'b'] }],
      ])
      expect(removals).toEqual(answers)
    })

    it.each([
      [403, 'The API key lacks albumAsset.delete.'],
      [400, LOCKED],
      [404, LOCKED],
    ])('explains the refusal and keeps the status when Immich answers %i', async (status, text) => {
      failWith(new ImmichError('Immich said no', status))

      await expect(writer.removePhotos('album-1', ['a'])).rejects.toEqual(
        new ImmichError(text, status),
      )
    })
  })

  describe('createAlbum', () => {
    it('makes the album with its photos in one request', async () => {
      sendJson.mockResolvedValue({ id: 'album-1', albumName: 'Beach', assetCount: 2 })

      const album = await writer.createAlbum('Beach', ['a', 'b'])

      expect(sendJson.mock.calls).toEqual([
        ['POST', '/api/albums', { albumName: 'Beach', assetIds: ['a', 'b'] }],
      ])
      expect(album).toEqual({ id: 'album-1', photoCount: 2 })
    })

    it('names the missing permission and keeps the status when Immich answers 403', async () => {
      failWith(new ImmichError('Immich said no', 403))

      await expect(writer.createAlbum('Beach', ['a'])).rejects.toEqual(
        new ImmichError('The API key lacks album.create.', 403),
      )
    })

    it('throws the same error when Immich answers 400', async () => {
      const error = failWith(new ImmichError('Immich said no', 400))

      await expect(writer.createAlbum('Beach', ['a'])).rejects.toBe(error)
    })
  })
})
