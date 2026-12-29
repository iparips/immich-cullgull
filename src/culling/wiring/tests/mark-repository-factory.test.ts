// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { FavouriteRepository } from '../../immich'
import { AssetSearcher, ImmichRequestSender } from '../../../shared/immich'
import { PhotoIdRepository } from '../../photo-ids'
import { MarkRepositoryFactory } from '../mark-repository-factory'

describe('MarkRepositoryFactory', () => {
  describe('build', () => {
    it('builds a repository that culls with the tag to-be-deleted through the sender given', async () => {
      const sender = new ImmichRequestSender('http://immich.test', 'key', vi.fn())
      const sendJson = vi.spyOn(sender, 'sendJson').mockResolvedValue([])
      const searcher = new AssetSearcher(sender)
      const marks = MarkRepositoryFactory.build(
        sender,
        searcher,
        new FavouriteRepository(sender, searcher),
        new PhotoIdRepository('/nowhere'),
      )
      sendJson.mockResolvedValueOnce([{ id: 'tag-1', value: 'to-be-deleted' }])

      await marks.restoreCulls(['photo-1'])

      expect(sendJson).toHaveBeenCalledWith('PUT', '/api/tags', { tags: ['to-be-deleted'] })
    })
  })
})
