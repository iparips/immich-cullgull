import { describe, expect, it } from 'vitest'
import { Viewport } from '../viewport'

describe('Viewport', () => {
  describe('zoomAround', () => {
    it('keeps the point where it was when zooming in on it', () => {
      const point = { x: 0.3, y: -0.2 }
      const before = new Viewport(2, 0.1, 0)

      const after = before.zoomAround(2, point, 10)

      const getScreenPosition = ({ zoom, offsetX, offsetY }: Viewport) => [
        (point.x - offsetX) * zoom,
        (point.y - offsetY) * zoom,
      ]
      const [x, y] = getScreenPosition(before)
      expect(after.zoom).toBe(4)
      expect(getScreenPosition(after)).toEqual([expect.closeTo(x), expect.closeTo(y)])
    })

    it('stops at the limit when zooming past the most allowed', () => {
      expect(new Viewport(2, 0, 0).zoomAround(8, { x: 0, y: 0 }, 5).zoom).toBe(5)
    })

    it('returns to zoom 1 with no offset when zooming out past the whole photo', () => {
      expect(new Viewport(2, 0.4, 0.1).zoomAround(0.1, { x: 0.2, y: 0 }, 5)).toEqual(
        new Viewport(1, 0, 0),
      )
    })
  })

  describe('moveBy', () => {
    it('moves the offset', () => {
      expect(new Viewport(3, 0.25, 0).moveBy(-0.5, 0.125)).toEqual(new Viewport(3, -0.25, 0.125))
    })

    it('stops at half a long edge when moving past the edge', () => {
      expect(new Viewport(3, 0.4, -0.4).moveBy(1, -1)).toEqual(new Viewport(3, 0.5, -0.5))
    })
  })
})
