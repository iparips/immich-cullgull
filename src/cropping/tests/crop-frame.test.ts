import { describe, expect, it } from 'vitest'
import { CropFrame } from '../crop-frame'

const PHOTO = { width: 3000, height: 2000 }
const TILTS = [2, 30, 45].flatMap((tilt) => [tilt, -tilt])
const CORNERS = [0, 3000].flatMap((x) => [0, 2000].map((y) => [x, y] as const))

/** How far the corner lies outside the photo, or 0. */
function measureOverhang({ centreX, centreY, width, height, tilt }: CropFrame): number {
  const radians = (tilt * Math.PI) / 180
  const [cos, sin] = [Math.cos(radians), Math.sin(radians)]
  const overhangs = [-1, 1].flatMap((right) =>
    [-1, 1].flatMap((down) => {
      const [x, y] = [(right * width) / 2, (down * height) / 2]
      const cornerX = centreX + x * cos + y * sin
      const cornerY = centreY - x * sin + y * cos
      return [-cornerX, cornerX - PHOTO.width, -cornerY, cornerY - PHOTO.height]
    }),
  )
  return Math.max(0, ...overhangs)
}

describe('CropFrame', () => {
  describe('fitInside', () => {
    it('leaves a frame that lies inside the photo as it is', () => {
      const frame = new CropFrame(1500, 1000, { width: 600, height: 400 }, 10)

      expect(frame.fitInside(PHOTO)).toEqual(frame)
    })

    it('shrinks a frame larger than the photo, and keeps its shape', () => {
      const frame = new CropFrame(1500, 1000, { width: 8000, height: 4000 }, 0)

      expect(frame.fitInside(PHOTO)).toEqual(
        new CropFrame(1500, 1000, { width: 3000, height: 1500 }, 0),
      )
    })

    it('moves in a frame that lies over an edge, and keeps its size', () => {
      const frame = new CropFrame(2900, 50, { width: 600, height: 400 }, 0)

      expect(frame.fitInside(PHOTO)).toEqual(
        new CropFrame(2700, 200, { width: 600, height: 400 }, 0),
      )
    })

    it.each(TILTS.flatMap((tilt) => CORNERS.map(([x, y]) => [tilt, x, y])))(
      'keeps every corner inside at a tilt of %i, pushed to %i, %i',
      (tilt, x, y) => {
        const frame = new CropFrame(x, y, { width: 2400, height: 1600 }, tilt).fitInside(PHOTO)

        expect(measureOverhang(frame)).toBeLessThan(1e-6)
      },
    )
  })

  describe('reshape', () => {
    const frame = new CropFrame(1200, 900, { width: 300, height: 300 }, 0)

    it.each([
      ["the photo's height with a portrait shape", 0.5, { width: 1000, height: 2000 }],
      ["the photo's width with a wider shape", 2, { width: 3000, height: 1500 }],
    ])('fills %s, and keeps the centre', (_, aspect, size) => {
      expect(frame.reshape(aspect, PHOTO)).toEqual(new CropFrame(1200, 900, size, 0))
    })
  })

  describe('scale', () => {
    it('scales the centre and the size, and leaves the tilt', () => {
      const frame = new CropFrame(100, 50, { width: 30, height: 20 }, 5)

      expect(frame.scale(2)).toEqual(new CropFrame(200, 100, { width: 60, height: 40 }, 5))
    })
  })

  describe('fromArea', () => {
    it('gives a frame whose toArea is the same area', () => {
      const area = { x: 101, y: 57, width: 333, height: 222 }

      expect(CropFrame.fromArea(area).toArea(PHOTO)).toEqual(area)
    })
  })

  describe('toArea', () => {
    it('gives whole pixels for a frame with fractions', () => {
      const frame = new CropFrame(500.2, 400.3, { width: 300.4, height: 200.6 }, 0)

      expect(frame.toArea(PHOTO)).toEqual({ x: 350, y: 300, width: 300, height: 201 })
    })

    it('stays within the photo when rounding would pass its edge', () => {
      const frame = new CropFrame(2949.75, 1000, { width: 100.5, height: 100 }, 0)

      expect(frame.toArea(PHOTO)).toEqual({ x: 2899, y: 950, width: 101, height: 100 })
    })
  })

  describe('isSameAs', () => {
    const frame = new CropFrame(500, 400, { width: 300, height: 200 }, 1)

    it.each([
      ['true for a difference in rounding', 500.4, 1.04, true],
      ['false for a pixel', 501, 1, false],
      ['false for a tenth of a degree', 500, 1.1, false],
    ])('is %s', (_, centreX, tilt, expected) => {
      const other = new CropFrame(centreX, 400, { width: 300, height: 200 }, tilt)

      expect(frame.isSameAs(other)).toBe(expected)
    })
  })
})
