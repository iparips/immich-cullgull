import { describe, expect, it } from 'vitest'
import { CropFrame } from '../../../../../cropping'
import { aCropStart } from '../../../../../testUtils/a-crop-start'
import { CropDraft } from '../../crop-draft'
import { type FrameCorner, FrameResizer } from '../frame-resizer'

describe('FrameResizer', () => {
  const start = aCropStart()
  const opened = CropDraft.open(start)
  const middle = opened.setFrame(new CropFrame(2000, 1500, { width: 2000, height: 1500 }, 0))
  const build = (draft: CropDraft) =>
    new FrameResizer(draft, start.size, { width: 800, height: 600 })

  describe('findFactor', () => {
    it.each<[string, FrameCorner, number, number]>([
      ['top left', { x: -1, y: -1 }, 400, 300],
      ['top right', { x: 1, y: -1 }, -400, 300],
      ['bottom right', { x: 1, y: 1 }, -400, -300],
      ['bottom left', { x: -1, y: 1 }, 400, -300],
    ])('halves the frame with the %s corner dragged to the middle', (_, corner, x, y) => {
      expect(build(middle).findFactor(corner, { x, y })).toBeCloseTo(0.5)
    })

    it("stops where the frame meets the photo's edge", () => {
      const factor = build(middle).findFactor({ x: 1, y: 1 }, { x: 9999, y: 9999 })

      expect(factor).toBeCloseTo(1.5)
    })

    it('does not grow a frame that covers the photo', () => {
      expect(build(opened).findFactor({ x: 1, y: 1 }, { x: 50, y: 50 })).toBe(1)
    })

    it('stops at the smallest frame', () => {
      const factor = build(middle).findFactor({ x: 1, y: 1 }, { x: -9999, y: -9999 })

      expect(factor * 2000).toBeCloseTo(middle.smallestWidth)
    })
  })

  describe('resize', () => {
    it('keeps the opposite corner and the shape', () => {
      const frame = build(middle).resize({ x: 1, y: 1 }, 0.5)

      expect(frame).toEqual(new CropFrame(1500, 1125, { width: 1000, height: 750 }, 0))
    })

    it.each<FrameCorner>([
      { x: -1, y: -1 },
      { x: 1, y: -1 },
      { x: 1, y: 1 },
      { x: -1, y: 1 },
    ])('fits a tilted photo at its largest, by the corner %o', (corner) => {
      const resizer = build(middle.setTilt(10))
      const moved = { x: corner.x * 9999, y: corner.y * 9999 }

      const frame = resizer.resize(corner, resizer.findFactor(corner, moved))

      expect(frame.width).toBeGreaterThan(2000)
      expect(frame.isSameAs(frame.fitInside(start.size))).toBe(true)
    })
  })
})
