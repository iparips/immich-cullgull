import { describe, expect, it } from 'vitest'
import { CropFrame } from '../crop-frame'
import { CropShape } from '../crop-shape'

const PHOTO = { width: 4000, height: 3000 }
const SQUARE = { width: 1000, height: 1000 }

describe('CropShape', () => {
  describe('find', () => {
    it("finds the photo's own shape for a frame over all of it", () => {
      expect(CropShape.find(CropFrame.cover(PHOTO), PHOTO)).toEqual(
        new CropShape('Original', 'landscape'),
      )
    })

    it('finds portrait 3:2 in a landscape photo, to within rounding', () => {
      const frame = new CropFrame(500, 500, { width: 200, height: 301 }, 0)

      expect(CropShape.find(frame, PHOTO)).toEqual(new CropShape('3:2', 'portrait'))
    })

    it("gives a square in a portrait photo the photo's orientation", () => {
      const frame = new CropFrame(500, 500, { width: 200, height: 200 }, 0)

      expect(CropShape.find(frame, { width: 3000, height: 4000 })).toEqual(
        new CropShape('1:1', 'portrait'),
      )
    })

    it('returns null for a shape that is not listed', () => {
      const frame = new CropFrame(500, 500, { width: 300, height: 100 }, 0)

      expect(CropShape.find(frame, PHOTO)).toBeNull()
    })
  })

  describe('getAspect', () => {
    it('turns Original into the other orientation of the photo', () => {
      expect(new CropShape('Original', 'portrait').getAspect(PHOTO)).toBe(3 / 4)
    })
  })

  describe('isSquare', () => {
    it.each([
      ['1:1', PHOTO, true],
      ['Original', SQUARE, true],
      ['Original', PHOTO, false],
    ] as const)('for %s in a photo of %j, is %s', (name, photo, expected) => {
      expect(new CropShape(name, 'landscape').isSquare(photo)).toBe(expected)
    })
  })
})
