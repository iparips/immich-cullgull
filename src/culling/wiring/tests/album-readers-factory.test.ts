// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { AssetSearcher, ImmichRequestSender } from '../../../shared/immich'
import { AlbumReadersFactory } from '../album-readers-factory'

describe('AlbumReadersFactory', () => {
  describe('build', () => {
    it('builds readers that all read through the sender given', async () => {
      const sender = new ImmichRequestSender('http://immich.test', 'key', vi.fn())
      const sendJson = vi.spyOn(sender, 'sendJson').mockResolvedValue([])

      const readers = AlbumReadersFactory.build(sender, new AssetSearcher(sender))
      await readers.albumReader.listAlbums()
      await readers.addableAlbumReader.listAddableOf('photo-1', 'user-1')
      await readers.otherAlbumsReader.readOtherAlbums('album-1')

      expect(sendJson.mock.calls).toEqual([
        ['GET', '/api/albums'],
        ['GET', '/api/albums?assetId=photo-1'],
        ['GET', '/api/albums'],
      ])
    })
  })
})
