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
      ['false for another cell height', new GridRows(10, 4, [], 624), false],
      ['false for months', new GridRows(10, 4, [0, 6]), false],
    ])('is %s', (_, other, isEqual) => {
      expect(rows.equals(other)).toBe(isEqual)
    })
  })

  describe('with taller cells', () => {
    const taller = new GridRows(10, 4, [], 624)

    it('puts the next row one cell and gap further down', () => {
      expect([0, 4, 8].map((index) => taller.getCellTop(index))).toEqual([0, 634, 1268])
    })

    it('finds the row at a height by the taller cells', () => {
      expect([633, 634].map((top) => taller.findRowStart(top))).toEqual([0, 4])
    })
  })

  it('has no heading in the first row without months', () => {
    expect(rows.getHeadingHeight(0)).toBe(0)
  })

  describe('in months', () => {
    // Headings at 0 and 686, and rows at 58, 372, 744 and 1058.
    const monthly = new GridRows(11, 4, [0, 6])

    it('counts the headings and the short row above a cell in getCellTop', () => {
      expect([0, 5, 6, 10].map((index) => monthly.getCellTop(index))).toEqual([58, 372, 744, 1058])
    })

    it.each([
      ["the heading's top in a month's first row", 9, 686],
      ["the cell's top in a later row", 10, 1058],
    ])('is %s in getRowTop', (_, index, top) => {
      expect(monthly.getRowTop(index)).toBe(top)
    })

    it("is 58 in a month's first row and 0 in a later one in getHeadingHeight", () => {
      expect([6, 10].map((index) => monthly.getHeadingHeight(index))).toEqual([58, 0])
    })

    it.each([
      ['the first photo of the month at a height on its heading', 686, 6],
      ['the short row at a height just above the next heading', 685, 4],
    ])('finds %s in findRowStart', (_, top, index) => {
      expect(monthly.findRowStart(top)).toBe(index)
    })

    it.each([
      ['after its columns for a full row', 1, 4],
      ["at the month's end for a short row", 4, 6],
    ])('ends %s in findRowEnd', (_, index, end) => {
      expect(monthly.findRowEnd(index)).toBe(end)
    })

    it.each([
      ['keeps the column within a month, going down', 1, 1, 5],
      ['goes down to the last photo of a shorter row', 3, 1, 5],
      ["goes down to the next month's first row from a short row", 5, 1, 7],
      ['stays on a photo in the last row, going down', 10, 1, 10],
      ['keeps the column within a month, going up', 5, -1, 1],
      ['goes up to the last photo of a short row at the end of a month', 9, -1, 5],
      ['stays on a photo in the first row, going up', 1, -1, 1],
    ] as const)('%s in findInNextRow', (_, index, direction, expected) => {
      expect(monthly.findInNextRow(index, direction)).toBe(expected)
    })
  })
})
