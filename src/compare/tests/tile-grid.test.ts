import { describe, expect, it } from 'vitest'
import { TileGrid } from '../tile-grid'

const landscape = { width: 4000, height: 3000 }
const portrait = { width: 3000, height: 4000 }

describe('TileGrid', () => {
  describe('getColumnCount', () => {
    it('returns 2 for two portraits in a wide window', () => {
      expect(TileGrid.getColumnCount([portrait, portrait], { width: 1600, height: 900 })).toBe(2)
    })

    it('returns 1 for two landscapes in a tall window', () => {
      expect(TileGrid.getColumnCount([landscape, landscape], { width: 900, height: 1600 })).toBe(1)
    })

    it('returns the count with the largest base for sixty photos', () => {
      const photos = Array.from({ length: 60 }, () => landscape)

      expect(TileGrid.getColumnCount(photos, { width: 1600, height: 900 })).toBe(9)
    })
  })
})
