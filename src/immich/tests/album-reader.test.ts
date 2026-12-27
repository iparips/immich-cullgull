// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../testUtils/a-photo'
import { AlbumReader } from '../album-reader'
import { aFakeSearcher, aFakeSender } from './fakes'

const anAlbum = (id: string, assetCount = 5) => ({ id, albumName: `Name of ${id}`, assetCount })

describe('AlbumReader', () => {
  let sendJson: ReturnType<typeof aFakeSender>['sendJson']
  let findPhotos: ReturnType<typeof aFakeSearcher>['findPhotos']
  let reader: AlbumReader

  beforeEach(() => {
    const fakeSender = aFakeSender()
    const fakeSearcher = aFakeSearcher(fakeSender.sender, [])
    sendJson = fakeSender.sendJson
    findPhotos = fakeSearcher.findPhotos
    reader = new AlbumReader(fakeSender.sender, fakeSearcher.searcher)
  })

  it('returns each album with its photo count from listAlbums', async () => {
    sendJson.mockResolvedValue([{ id: 'album-1', albumName: 'Beach Holiday', assetCount: 12 }])

    const albums = await reader.listAlbums()

    expect(sendJson).toHaveBeenCalledWith('GET', '/api/albums')
    expect(albums).toEqual([{ id: 'album-1', name: 'Beach Holiday', photoCount: 12 }])
  })

  describe('readPhotos', () => {
    it('returns photos oldest first', async () => {
      const later = aPhoto({ id: 'a', takenAt: '2026-05-01T10:00:05.000Z' })
      const earlier = aPhoto({ id: 'b', takenAt: '2026-05-01T10:00:01.000Z' })
      findPhotos.mockResolvedValue([later, earlier])

      const photos = await reader.readPhotos('album-1')

      expect(findPhotos).toHaveBeenCalledWith({ albumIds: { any: ['album-1'] } })
      expect(photos).toEqual([earlier, later])
    })

    it('orders photos by ID when they were taken at the same moment', async () => {
      findPhotos.mockResolvedValue([aPhoto({ id: 'b' }), aPhoto({ id: 'a' })])

      const photos = await reader.readPhotos('album-1')

      expect(photos.map(({ id }) => id)).toEqual(['a', 'b'])
    })
  })

  describe('readOtherAlbumNames', () => {
    it('lists both names when a photo is in two other albums', async () => {
      sendJson.mockResolvedValue([anAlbum('open'), anAlbum('x'), anAlbum('y')])
      findPhotos.mockResolvedValue([aPhoto({ id: 'photo-1' })])

      const names = await reader.readOtherAlbumNames('open')

      expect(findPhotos.mock.calls).toEqual([
        [{ albumIds: { all: ['open', 'x'] } }],
        [{ albumIds: { all: ['open', 'y'] } }],
      ])
      expect(names).toEqual({ 'photo-1': ['Name of x', 'Name of y'] })
    })

    it('leaves out a photo that is in no other album', async () => {
      sendJson.mockResolvedValue([anAlbum('open'), anAlbum('x')])

      expect(await reader.readOtherAlbumNames('open')).toEqual({})
    })

    it('does not search an empty album', async () => {
      sendJson.mockResolvedValue([anAlbum('open'), anAlbum('x', 0)])

      await reader.readOtherAlbumNames('open')

      expect(findPhotos).not.toHaveBeenCalled()
    })

    it('rejects when one search fails, so no name is silently missing', async () => {
      sendJson.mockResolvedValue([anAlbum('open'), anAlbum('x'), anAlbum('y')])
      findPhotos.mockRejectedValueOnce(new Error('search failed'))

      await expect(reader.readOtherAlbumNames('open')).rejects.toThrow('search failed')
    })
  })
})
