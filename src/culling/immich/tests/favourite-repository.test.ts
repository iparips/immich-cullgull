// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { FavouriteRepository } from '../favourite-repository'
import { aFakeSearcher, aFakeSender } from '../../../shared/testUtils/fake-immich'

describe('FavouriteRepository', () => {
  it("returns the album's favourites from readFavouriteIds", async () => {
    const { sender } = aFakeSender()
    const { searcher, findPhotos } = aFakeSearcher(sender, [aPhoto({ id: 'photo-1' })])

    const favouriteIds = await new FavouriteRepository(sender, searcher).readFavouriteIds('album-1')

    expect(findPhotos).toHaveBeenCalledWith({
      albumIds: { any: ['album-1'] },
      visibility: { eq: 'timeline' },
      isFavorite: { eq: true },
    })
    expect(favouriteIds).toEqual(['photo-1'])
  })

  it('returns what Immich says of one photo from isFavourite', async () => {
    const { sender, sendJson } = aFakeSender()
    sendJson.mockResolvedValue({ id: 'photo-1', isFavorite: true })
    const { searcher } = aFakeSearcher(sender, [])

    const isFavourite = await new FavouriteRepository(sender, searcher).isFavourite('photo-1')

    expect(sendJson).toHaveBeenCalledWith('GET', '/api/assets/photo-1')
    expect(isFavourite).toBe(true)
  })

  it.each([true, false])('sends isFavourite %s for the photo from setFavourite', async (value) => {
    const { sender, sendJson } = aFakeSender()
    sendJson.mockResolvedValue(null)
    const { searcher } = aFakeSearcher(sender, [])

    await new FavouriteRepository(sender, searcher).setFavourite('photo-1', value)

    expect(sendJson.mock.calls).toEqual([
      ['PATCH', '/api/assets', { ids: ['photo-1'], isFavorite: value }],
    ])
  })
})
