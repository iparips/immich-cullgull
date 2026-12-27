// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { aPhoto } from '../../testUtils/a-photo'
import { FavouriteReader } from '../favourite-reader'
import { aFakeSearcher, aFakeSender } from './fakes'

describe('FavouriteReader', () => {
  it("returns the album's favourites from readFavouriteIds", async () => {
    const { sender } = aFakeSender()
    const { searcher, findPhotos } = aFakeSearcher(sender, [aPhoto({ id: 'photo-1' })])

    const favouriteIds = await new FavouriteReader(sender, searcher).readFavouriteIds('album-1')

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

    const isFavourite = await new FavouriteReader(sender, searcher).isFavourite('photo-1')

    expect(sendJson).toHaveBeenCalledWith('GET', '/api/assets/photo-1')
    expect(isFavourite).toBe(true)
  })
})
