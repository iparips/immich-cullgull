import { describe, expect, it } from 'vitest'
import { GridRows } from '../grid-rows'

describe('GridRows', () => {
  const rows = new GridRows(10, 4)

  describe('getCellTop', () => {
    it('is the same for every photo in a row, and 314 more in the next', () => {
      expect([4, 7, 8].map((index) => rows.getCellTop(index))).toEqual([314, 314, 628])
    })
  })

  describe('findRowStart', () => {
    it('finds the first photo of the row at that height', () => {
      expect([313, 314].map((top) => rows.findRowStart(top))).toEqual([0, 4])
    })

    it.each([
      ['the first photo above the grid', -400, 0],
      ["the last row's first photo below the grid", 5000, 8],
    ])('finds %s', (_, top, index) => {
      expect(rows.findRowStart(top)).toBe(index)
    })

    it('finds 0 when there are no photos', () => {
      expect(new GridRows(0, 4).findRowStart(500)).toBe(0)
    })
  })

  describe('equals', () => {
    it.each([
      ['true for the same numbers', new GridRows(10, 4), true],
      ['false for another number of photos', new GridRows(11, 4), false],
      ['false for another number of columns', new GridRows(10, 5), false],
    ])('is %s', (_, other, isEqual) => {
      expect(rows.equals(other)).toBe(isEqual)
    })
  })
})
