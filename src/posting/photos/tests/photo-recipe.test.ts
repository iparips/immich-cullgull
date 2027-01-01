// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { aCamera, aFoundPhoto } from '../../testUtils/a-found-photo'
import { PhotoRecipe } from '../photo-recipe'

describe('PhotoRecipe', () => {
  describe('buildKey', () => {
    const key = PhotoRecipe.buildKey(aFoundPhoto(), 1000)

    it('gives 64 hexadecimal characters', () => {
      expect(key).toMatch(/^[0-9a-f]{64}$/)
    })

    it.each([
      ['a photo with the same details', aFoundPhoto()],
      ['another file name', aFoundPhoto({ fileName: 'IMG_0002.jpg' })],
      ['another tag', aFoundPhoto({ otherTags: ['cullgull/2026-12/boats'] })],
    ])('gives the same key for %s', (_, photo) => {
      expect(PhotoRecipe.buildKey(photo, 1000)).toBe(key)
    })

    it.each([
      ['photo', aFoundPhoto({ assetId: 'photo-2' }), 1000],
      ['version', aFoundPhoto({ pictureVersion: 'BBBB' }), 1000],
      ['camera', aFoundPhoto({ camera: aCamera({ iso: 200 }) }), 1000],
      ['limit', aFoundPhoto(), 2000],
    ])('gives another key for another %s', (_, photo, maxBytes) => {
      expect(PhotoRecipe.buildKey(photo, maxBytes)).not.toBe(key)
    })
  })
})
