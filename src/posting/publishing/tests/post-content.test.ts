import { describe, expect, it } from 'vitest'
import { aServerLimits } from '../../testUtils/a-pixelfed-account'
import { aGroupView, aPhotoView } from '../../testUtils/a-posts-view'
import { ContentPhoto } from '../models/content-photo'
import { PostContent } from '../models/post-content'

const a = new ContentPhoto('a', 'A tram', 'key-a')
const b = new ContentPhoto('b', '', 'key-b')
const content = new PostContent('Trams', [a, b])

describe('PostContent', () => {
  describe('buildFrom', () => {
    it('holds the caption, and the first photos that the server takes', () => {
      const photos = ['a', 'b', 'c'].map((assetId) => aPhotoView({ assetId, altText: 'A tram' }))
      const group = aGroupView({ caption: 'Trams', photos })

      expect(PostContent.buildFrom(group, aServerLimits({ maxPhotos: 2 }))).toEqual({
        caption: 'Trams',
        photos: [
          { assetId: 'a', altText: 'A tram', preparedKey: 'key-1' },
          { assetId: 'b', altText: 'A tram', preparedKey: 'key-1' },
        ],
      })
    })
  })

  describe('hasPhotosOf and isSameAs', () => {
    it('are both true for equal content', () => {
      const equal = new PostContent('Trams', [a, new ContentPhoto('b', '', 'key-b')])

      expect([content.hasPhotosOf(equal), content.isSameAs(equal)]).toEqual([true, true])
    })

    it.each([
      ['caption', new PostContent('Boats', [a, b])],
      ['alt text', new PostContent('Trams', [a, new ContentPhoto('b', 'A boat', 'key-b')])],
    ])('has the same photos, but is not the same, with another %s', (_, other) => {
      expect([content.hasPhotosOf(other), content.isSameAs(other)]).toEqual([true, false])
    })

    it.each([
      ['another picture', [a, new ContentPhoto('b', '', 'key-new')]],
      ['another photo', [a, new ContentPhoto('c', '', 'key-b')]],
      ['another order', [b, a]],
      ['fewer photos', [a]],
    ])('has not the same photos, and is not the same, with %s', (_, photos) => {
      const other = new PostContent('Trams', photos)

      expect([content.hasPhotosOf(other), content.isSameAs(other)]).toEqual([false, false])
    })
  })
})
