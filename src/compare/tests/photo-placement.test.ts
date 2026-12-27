import { describe, expect, it } from 'vitest'
import { PhotoPlacement } from '../photo-placement'
import { Viewport } from '../viewport'

const landscape = { width: 4000, height: 3000 }
const portrait = { width: 3000, height: 4000 }
const tile = { width: 400, height: 400 }

/** The rectangle a layer covers in its tile, read back out of the CSS transform. */
const readRectangle = (transform: string, layer: { width: number; height: number }) => {
  const [x, y, scale] = (transform.match(/-?[\d.]+(e-?\d+)?/g) ?? []).map(Number)
  return { x, y, width: layer.width * scale, height: layer.height * scale }
}

describe('PhotoPlacement', () => {
  describe('getBaseLongEdge', () => {
    it('fits one shape whole in the tile', () => {
      const wideTile = { width: 800, height: 300 }

      expect(PhotoPlacement.getBaseLongEdge([landscape], wideTile)).toBe(400)
    })

    it('uses the smaller of the two for portrait and landscape together, so both fit', () => {
      const wideTile = { width: 800, height: 300 }

      expect(PhotoPlacement.getBaseLongEdge([landscape, portrait], wideTile)).toBe(300)
    })
  })

  describe('getMaxZoom', () => {
    it('uses the largest of photos of different sizes', () => {
      const small = { width: 2000, height: 1500 }

      expect(PhotoPlacement.getMaxZoom([small, landscape], 400, 2)).toBe(10)
    })

    it('returns 1, never less, when every photo is under half the base long edge', () => {
      expect(PhotoPlacement.getMaxZoom([{ width: 100, height: 80 }], 400, 2)).toBe(1)
    })
  })

  describe('getTransform', () => {
    it('centres the photo in the tile when there is no offset', () => {
      const transform = new PhotoPlacement(landscape, tile, 400).getTransform(
        Viewport.WHOLE_PHOTO,
        4000,
      )

      expect(transform).toBe('translate(0px, 50px) scale(0.1)')
    })

    it('covers the same rectangle for one photo at two resolutions', () => {
      const viewport = new Viewport(3, 0.2, -0.1)
      const half = { width: 2000, height: 1500 }
      const placement = new PhotoPlacement(landscape, tile, 400)

      const fullRectangle = readRectangle(placement.getTransform(viewport, 4000), landscape)
      const halfRectangle = readRectangle(placement.getTransform(viewport, 2000), half)

      expect(halfRectangle).toEqual(fullRectangle)
    })

    it('moves portrait and landscape by the same distance for one offset', () => {
      const getMove = (photo: typeof landscape) => {
        const placement = new PhotoPlacement(photo, tile, 400)
        const [before, after] = [new Viewport(2, 0, 0), new Viewport(2, 0.25, 0.1)].map(
          (viewport) => readRectangle(placement.getTransform(viewport, photo.width), photo),
        )
        return [after.x - before.x, after.y - before.y]
      }

      expect(getMove(landscape)).toEqual([-200, -80])
      expect(getMove(portrait)).toEqual([-200, -80])
    })
  })

  it('returns the shorter side of a portrait photo from getDrawnWidth', () => {
    const placement = new PhotoPlacement(portrait, tile, 400)

    expect(placement.getDrawnWidth(new Viewport(2, 0, 0))).toBe(600)
  })
})
