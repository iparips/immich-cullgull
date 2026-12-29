import { describe, expect, it } from 'vitest'
import { CropFrame } from '../../../../cropping'
import { aCropStart } from '../../../../testUtils/a-crop-start'
import { CropDraft } from '../crop-draft'
import { CropPlacement } from '../crop-placement'

const MEDIA = { width: 800, height: 600 }

describe('CropPlacement', () => {
  const start = aCropStart()
  const placement = new CropPlacement(start, MEDIA, { width: 400, height: 300 })

  describe('place', () => {
    it('puts a centred frame at no offset, with the photo as large as the frame needs', () => {
      const { crop, zoom } = placement.place(CropDraft.open(start))

      expect(crop).toEqual({ x: 0, y: 0 })
      expect(zoom).toBe(0.5)
    })

    it('zooms a photo on its side by its own width', () => {
      const turned = aCropStart({
        size: { width: 3000, height: 4000 },
        turn: { isMirrored: false, degrees: 90 },
      })
      const placed = new CropPlacement(turned, MEDIA, { width: 300, height: 400 })

      expect(placed.place(CropDraft.open(turned)).zoom).toBe(0.5)
    })

    it('lets the frame shrink to the smallest width, and grow to the largest', () => {
      const { minZoom, maxZoom } = placement.place(CropDraft.open(start).zoomBy(3))

      expect(minZoom).toBeCloseTo(0.5)
      expect(maxZoom).toBeCloseTo(15)
    })

    it('has the offset, the turn, the flip and the zoom in its transform', () => {
      const savedFrame = { centreX: 1000, centreY: 1500, width: 2000, height: 1500, tilt: 0 }
      const turn = { isMirrored: true, degrees: 180 } as const
      const mirrored = aCropStart({ turn, savedFrame })
      const placed = new CropPlacement(mirrored, MEDIA, { width: 400, height: 300 })

      expect(placed.place(CropDraft.open(mirrored)).transform).toBe(
        'translate(200px, 0px) rotate(180deg) scaleX(-1) scale(1)',
      )
    })
  })

  describe('drag', () => {
    it('gives back the frame whose crop is passed in, at a tilt', () => {
      const savedFrame = { centreX: 1800, centreY: 1300, width: 800, height: 600, tilt: 20 }
      const draft = CropDraft.open(aCropStart({ savedFrame }))
      const { crop } = placement.place(draft)

      const dragged = placement.drag(draft.frame, crop)

      expect(dragged.isSameAs(draft.frame)).toBe(true)
    })
  })

  describe('zoom', () => {
    it('gives the frame that shows at the crop and the zoom', () => {
      const crop = { x: 100, y: -50 }

      const zoomed = placement.zoom(CropFrame.cover(start.size), crop, 2)

      expect(zoomed).toEqual(new CropFrame(1750, 1625, { width: 1000, height: 750 }, 0))
    })
  })
})
