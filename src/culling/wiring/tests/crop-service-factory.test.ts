// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { AddableAlbumReader, FavouriteRepository } from '../../immich'
import { AssetSearcher, ImmichRequestSender } from '../../../shared/immich'
import { PhotoIdRepository } from '../../photo-ids'
import { CropServiceFactory } from '../crop-service-factory'
import { MarkRepositoryFactory } from '../mark-repository-factory'

describe('CropServiceFactory', () => {
  describe('build', () => {
    it('builds a service that reads a photo through the sender given', async () => {
      const sender = new ImmichRequestSender('http://immich.test', 'key', vi.fn())
      const sendJson = vi.spyOn(sender, 'sendJson').mockRejectedValue(new Error('Immich said no'))

      const searcher = new AssetSearcher(sender)
      const addableAlbumReader = new AddableAlbumReader(sender)
      const favourites = new FavouriteRepository(sender, searcher)
      const unpicked = new PhotoIdRepository('/nowhere')
      const markRepository = MarkRepositoryFactory.build(sender, searcher, favourites, unpicked)
      const lookedAtRepository = new PhotoIdRepository('/nowhere')
      const services = { addableAlbumReader, markRepository, lookedAtRepository }

      const reading = CropServiceFactory.build(sender, services).readStart('photo-1')

      await expect(reading).rejects.toThrow('Immich said no')
      expect(sendJson.mock.calls).toEqual([['GET', '/api/assets/photo-1']])
    })
  })
})
