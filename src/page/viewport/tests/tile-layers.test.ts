import { describe, expect, it, vi } from 'vitest'
import { DecodedPhoto, PhotoPlacement, Viewport } from '../../../compare'
import { TileLayers } from '../tile-layers'

describe('TileLayers', () => {
  describe('paint', () => {
    const photo = { width: 4000, height: 3000 }
    const placement = new PhotoPlacement(photo, { width: 400, height: 300 }, 400)
    const aCanvas = (width: number) => Object.assign(document.createElement('canvas'), { width })
    const aPreview = (naturalWidth: number) => {
      const preview = document.createElement('img')
      vi.spyOn(preview, 'naturalWidth', 'get').mockReturnValue(naturalWidth)
      return preview
    }
    const paint = (zoom: number) => {
      const layers = { preview: aPreview(1000), half: aCanvas(2000), full: aCanvas(4000) }
      const decoded = new DecodedPhoto(layers.full, layers.half)
      new TileLayers(layers.preview, decoded, placement).paint(new Viewport(zoom, 0, 0), 2)
      return Object.entries(layers)
        .filter(([, { style }]) => style.visibility === 'visible')
        .map(([name]) => name)
    }

    it.each([
      [1, 'preview'],
      [2, 'half'],
      [4, 'full'],
    ])('at zoom %d shows only the %s layer', (zoom, name) => {
      expect(paint(zoom)).toEqual([name])
    })

    it('places a preview that has not loaded yet at its expected width', () => {
      const preview = aPreview(0)

      new TileLayers(preview, null, placement).paint(Viewport.WHOLE_PHOTO, 2)

      expect(preview.style.width).toBe('1440px')
      expect(preview.style.visibility).toBe('visible')
    })
  })
})
