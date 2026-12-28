// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { CropFrame } from '../../cropping'
import { TiltedCanvas } from '../tilted-canvas'

const PHOTO = { width: 400, height: 300 }

describe('TiltedCanvas', () => {
  describe('getArea', () => {
    it('gives the frame less one pixel on each side without a tilt', () => {
      const frame = CropFrame.fromArea({ x: 50, y: 20, width: 200, height: 100 })

      expect(new TiltedCanvas(PHOTO, 0).getArea(frame)).toEqual({
        x: 51,
        y: 21,
        width: 198,
        height: 98,
      })
    })

    it('turns the offset of a frame off the centre with the photo', () => {
      const frame = new CropFrame(300, 150, { width: 52, height: 42 }, 30)

      // The canvas is 496 by 460, and an offset of 100, 0 turns into 86.6, 50.
      expect(new TiltedCanvas(PHOTO, 30).getArea(frame)).toEqual({
        x: 309,
        y: 260,
        width: 50,
        height: 40,
      })
    })

    it('is at least one pixel wide and high', () => {
      const frame = new CropFrame(200, 150, { width: 2, height: 2 }, 0)

      expect(new TiltedCanvas(PHOTO, 0).getArea(frame)).toMatchObject({ width: 1, height: 1 })
    })
  })
})
