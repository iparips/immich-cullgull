import { describe, expect, it } from 'vitest'
import { CropFrame, CropShape } from '../../../../cropping'
import { aCropStart } from '../../../../testUtils/a-crop-start'
import { CropDraft } from '../crop-draft'

describe('CropDraft', () => {
  const draft = CropDraft.open(aCropStart())
  const whole = CropFrame.cover({ width: 4000, height: 3000 })

  describe('open', () => {
    it('shows the whole photo when it has no crop', () => {
      expect(draft.frame).toEqual(whole)
    })

    it('shows the crop the photo has', () => {
      const savedFrame = { centreX: 500, centreY: 400, width: 300, height: 200, tilt: 0 }

      const { frame } = CropDraft.open(aCropStart({ savedFrame }))

      expect(frame).toEqual(new CropFrame(500, 400, { width: 300, height: 200 }, 0))
    })
  })

  describe('isChanged', () => {
    const zoomed = draft.zoomBy(2)

    it.each([
      ['false at first', draft, false],
      ['true once zoomed', zoomed, true],
      ['false after a reset', zoomed.reset(), false],
      ['false when zoomed and zoomed back', zoomed.zoomBy(0.5), false],
    ])('is %s', (_, changed, expected) => {
      expect(changed.isChanged).toBe(expected)
    })
  })

  describe('setTilt', () => {
    it.each([
      [2.34, 2.3],
      [60, 45],
      [-60, -45],
    ])('takes %d as %d', (given, tilt) => {
      expect(draft.setTilt(given).frame.tilt).toBe(tilt)
    })

    it('zooms in as it tilts, and back out as it is tilted back', () => {
      const tilted = draft.setTilt(10)

      expect(tilted.frame.width).toBeLessThan(4000)
      expect(tilted.setTilt(0).frame).toEqual(whole)
    })

    it('is a change, which makes a new photo', () => {
      const tilted = draft.tiltBy(0.1)

      expect(tilted.isChanged).toBe(true)
      expect(tilted.makesNewPhoto).toBe(true)
    })
  })

  describe('makesNewPhoto', () => {
    it.each([true, false])('is %s without a tilt, as for a live photo', (isLivePhoto) => {
      expect(CropDraft.open(aCropStart({ isLivePhoto })).makesNewPhoto).toBe(isLivePhoto)
    })
  })

  describe('setFrame', () => {
    it('keeps the frame inside the photo', () => {
      const outside = new CropFrame(0, 0, { width: 400, height: 300 }, 0)

      expect(draft.setFrame(outside).frame).toEqual(
        new CropFrame(200, 150, { width: 400, height: 300 }, 0),
      )
    })

    it('returns the very same draft for the frame shown', () => {
      expect(draft.setFrame(whole.moveTo(2000.2, 1500))).toBe(draft)
    })
  })

  describe('chooseShape', () => {
    it('keeps the orientation, and fills the photo', () => {
      const { frame } = draft.chooseOrientation('portrait').chooseShape('3:2')

      expect(frame).toEqual(new CropFrame(2000, 1500, { width: 2000, height: 3000 }, 0))
    })
  })

  describe('chooseOrientation', () => {
    it('turns the shape chosen', () => {
      const { frame, shape, orientation } = draft.chooseShape('16:9').chooseOrientation('portrait')

      expect(frame).toEqual(new CropFrame(2000, 1500, { width: 1687.5, height: 3000 }, 0))
      expect(shape).toEqual(new CropShape('16:9', 'portrait'))
      expect(orientation).toBe('portrait')
    })

    it('leaves the frame as it is for the orientation it has', () => {
      expect(draft.chooseOrientation('landscape')).toBe(draft)
    })
  })

  describe('shape', () => {
    it.each([
      [900, 'landscape'],
      [100, 'portrait'],
    ])('is null for an unlisted shape %i wide, which has an orientation', (width, orientation) => {
      const savedFrame = { centreX: 2000, centreY: 1500, width, height: 300, tilt: 0 }

      const opened = CropDraft.open(aCropStart({ savedFrame }))

      expect(opened.shape).toBeNull()
      expect(opened.isSquare).toBe(false)
      expect(opened.orientation).toBe(orientation)
    })
  })

  describe('zoomBy', () => {
    it.each([
      ['the whole photo', { width: 4000, height: 3000 }, 0.1, 4000],
      ['100 pixels on its short side', { width: 4000, height: 2000 }, 1000, 200],
      ["the photo's own size where that is under 100 pixels", { width: 80, height: 40 }, 10, 80],
    ])('stops at %s', (_, size, factor, width) => {
      const { frame } = CropDraft.open(aCropStart({ size })).zoomBy(factor)

      expect(frame.width).toBeCloseTo(width)
    })
  })
})
