// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../testUtils/a-photo'
import { AlbumReader } from '../album-reader'
import { aFakeSearcher, aFakeSender } from '../../../testUtils/fake-immich'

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
    sendJson.mockResolvedValue([
      {
        id: 'album-1',
        albumName: 'Beach Holiday',
        assetCount: 12,
        createdAt: '2026-05-01T10:00:00.000Z',
      },
    ])

    const albums = await reader.listAlbums()

    expect(sendJson).toHaveBeenCalledWith('GET', '/api/albums')
    expect(albums).toEqual([
      {
        id: 'album-1',
        name: 'Beach Holiday',
        photoCount: 12,
        createdAt: '2026-05-01T10:00:00.000Z',
      },
    ])
  })

  describe('readPhotos', () => {
    it('returns the photos not archived, oldest first', async () => {
      const later = aPhoto({ id: 'a', takenAt: '2026-05-01T10:00:05.000Z' })
      const earlier = aPhoto({ id: 'b', takenAt: '2026-05-01T10:00:01.000Z' })
      findPhotos.mockResolvedValue([later, earlier])

      const photos = await reader.readPhotos('album-1')

      expect(findPhotos).toHaveBeenCalledWith(
        {
          albumIds: { any: ['album-1'] },
          visibility: { eq: 'timeline' },
        },
        true,
      )
      expect(photos).toEqual([earlier, later])
    })

    it('asks for every photo in the timeline when given that instead of an album', async () => {
      await reader.readPhotos('timeline')

      expect(findPhotos).toHaveBeenCalledWith(
        {
          visibility: { eq: 'timeline' },
        },
        true,
      )
    })

    it('orders photos by ID when they were taken at the same moment', async () => {
      findPhotos.mockResolvedValue([aPhoto({ id: 'b' }), aPhoto({ id: 'a' })])

      const photos = await reader.readPhotos('album-1')

      expect(photos.map(({ id }) => id)).toEqual(['a', 'b'])
    })
  })
})
