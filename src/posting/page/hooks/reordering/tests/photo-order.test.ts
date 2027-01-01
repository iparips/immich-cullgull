import { describe, expect, it } from 'vitest'
import { aPhotoView } from '../../../../testUtils/a-posts-view'
import { PhotoOrder } from '../photo-order'

describe('PhotoOrder', () => {
  const order = new PhotoOrder(['a', 'b', 'c'])

  it.each([
    ['a', 2, ['b', 'c', 'a']],
    ['c', 0, ['c', 'a', 'b']],
    ['a', -1, ['a', 'b', 'c']],
    ['c', 3, ['a', 'b', 'c']],
  ])('moves %s to index %i, and no further than the ends', (assetId, index, expected) => {
    expect(order.move(assetId, index).assetIds).toEqual(expected)
  })

  it('arranges photos with the unknown ones last, and without those that are gone', () => {
    const photos = ['d', 'a', 'c'].map((assetId) => aPhotoView({ assetId }))

    expect(order.arrange(photos).map(({ assetId }) => assetId)).toEqual(['a', 'c', 'd'])
  })
})
