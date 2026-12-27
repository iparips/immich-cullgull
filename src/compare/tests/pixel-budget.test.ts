import { describe, expect, it } from 'vitest'
import { PixelBudget } from '../pixel-budget'

describe('PixelBudget', () => {
  describe('allocate', () => {
    it('returns every true size when the total is within the budget', () => {
      const photos = [
        { width: 400, height: 300 },
        { width: 100, height: 200 },
      ]

      expect(PixelBudget.allocate(photos, 140_000)).toEqual(photos)
    })

    it('shrinks equal photos alike, keeping their shape, to a total within the budget', () => {
      const photo = { width: 400, height: 300 }

      expect(PixelBudget.allocate([photo, photo], 60_000)).toEqual([
        { width: 200, height: 150 },
        { width: 200, height: 150 },
      ])
    })

    it('keeps the true size of a small photo, and shares what it leaves among the others', () => {
      const small = { width: 100, height: 100 }
      const large = { width: 400, height: 300 }

      expect(PixelBudget.allocate([large, small, large], 70_000)).toEqual([
        { width: 200, height: 150 },
        small,
        { width: 200, height: 150 },
      ])
    })
  })
})
