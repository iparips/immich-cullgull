// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { AlbumReader } from '../../../../shared/immich'
import { OtherAlbumsReader } from '../other-albums-reader'
import { aFakeSearcher, aFakeSender } from '../../../../shared/testUtils/fake-immich'

const anAlbum = (id: string, assetCount = 5) => ({ id, albumName: `Name of ${id}`, assetCount })

describe('OtherAlbumsReader', () => {
  let sendJson: ReturnType<typeof aFakeSender>['sendJson']
  let findPhotos: ReturnType<typeof aFakeSearcher>['findPhotos']
  let reader: OtherAlbumsReader

  beforeEach(() => {
    const { sender, ...fakeSender } = aFakeSender()
    const { searcher, ...fakeSearcher } = aFakeSearcher(sender, [])
    sendJson = fakeSender.sendJson
    findPhotos = fakeSearcher.findPhotos
    reader = new OtherAlbumsReader(new AlbumReader(sender, searcher), searcher)
  })

  describe('readOtherAlbums', () => {
    const X = { id: 'x', name: 'Name of x' }
    const Y = { id: 'y', name: 'Name of y' }

    it('lists the ID and name of both when a photo is in two other albums', async () => {
      sendJson.mockResolvedValue([anAlbum('open'), anAlbum('x'), anAlbum('y')])
      findPhotos.mockResolvedValue([aPhoto({ id: 'photo-1' })])

      const otherAlbums = await reader.readOtherAlbums('open')

      expect(findPhotos.mock.calls).toEqual([
        [{ albumIds: { all: ['open', 'x'] } }],
        [{ albumIds: { all: ['open', 'y'] } }],
      ])
      expect(otherAlbums).toEqual({ 'photo-1': [X, Y] })
    })

    it('lists both when two other albums have the same name', async () => {
      const namesakes = ['x', 'y'].map((id) => ({ ...anAlbum(id), albumName: 'Beach' }))
      sendJson.mockResolvedValue(namesakes)
      findPhotos.mockResolvedValue([aPhoto({ id: 'photo-1' })])

      expect(await reader.readOtherAlbums('open')).toEqual({
        'photo-1': [
          { id: 'x', name: 'Beach' },
          { id: 'y', name: 'Beach' },
        ],
      })
    })

    it('leaves out a photo that is in no other album', async () => {
      sendJson.mockResolvedValue([anAlbum('open'), anAlbum('x')])

      expect(await reader.readOtherAlbums('open')).toEqual({})
    })

    it("names every album of the timeline's photos", async () => {
      sendJson.mockResolvedValue([anAlbum('x')])
      findPhotos.mockResolvedValue([aPhoto({ id: 'photo-1' })])

      const otherAlbums = await reader.readOtherAlbums('timeline')

      expect(findPhotos.mock.calls).toEqual([
        [{ visibility: { eq: 'timeline' }, albumIds: { any: ['x'] } }],
      ])
      expect(otherAlbums).toEqual({ 'photo-1': [X] })
    })

    it('does not search an empty album', async () => {
      sendJson.mockResolvedValue([anAlbum('open'), anAlbum('x', 0)])

      await reader.readOtherAlbums('open')

      expect(findPhotos).not.toHaveBeenCalled()
    })

    it('rejects when one search fails, so no album is silently missing', async () => {
      sendJson.mockResolvedValue([anAlbum('open'), anAlbum('x'), anAlbum('y')])
      findPhotos.mockRejectedValueOnce(new Error('search failed'))

      await expect(reader.readOtherAlbums('open')).rejects.toThrow('search failed')
    })
  })
})
