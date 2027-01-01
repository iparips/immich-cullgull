import { describe, expect, it } from 'vitest'
import { ThumbnailSize } from '../thumbnail-size'

describe('ThumbnailSize', () => {
  describe('parse', () => {
    it('gives the height stored', () => {
      expect(ThumbnailSize.parse('320').imageHeight).toBe(320)
    })

    it.each([
      ['nothing stored', null],
      ['text that is no number', 'large'],
      ['a height below the smallest', '144'],
      ['a height above the largest', '496'],
      ['a height between two steps', '170'],
    ])('is the smallest for %s', (_, text) => {
      expect(ThumbnailSize.parse(text)).toBe(ThumbnailSize.SMALLEST)
    })
  })

  describe('getCellHeight and columnWidth', () => {
    it.each([
      ['304 high and 190 wide at the smallest', ThumbnailSize.SMALLEST, 304, 190],
      ['624 high and 570 wide at the largest', ThumbnailSize.LARGEST, 624, 570],
    ])('is %s', (_, size, cellHeight, columnWidth) => {
      expect([size.getCellHeight(144), size.columnWidth]).toEqual([cellHeight, columnWidth])
    })
  })

  describe('getImageSize', () => {
    it('is the thumbnail at the smallest, on a screen of any density', () => {
      expect(ThumbnailSize.SMALLEST.getImageSize(3)).toBe('thumbnail')
    })

    it('is the thumbnail above the smallest while it fills the box', () => {
      expect(new ThumbnailSize(240).getImageSize(1)).toBe('thumbnail')
    })

    it('is the preview above the smallest once it does not', () => {
      expect(new ThumbnailSize(256).getImageSize(1)).toBe('preview')
    })
  })
})
