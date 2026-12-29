import { describe, expect, it } from 'vitest'
import { DrawnPhotos } from '../drawn-photos'
import { GridRows } from '../grid-rows'

const getRange = ({ start, end }: DrawnPhotos) => ({ start, end })
const getHeights = ({ heightAbove, heightBelow }: DrawnPhotos) => ({ heightAbove, heightBelow })

describe('DrawnPhotos', () => {
  // 25 rows of 314px, the last holding 2 photos.
  const rows = new GridRows(98, 4)

  describe('when the screen is in the middle', () => {
    const drawn = DrawnPhotos.build(rows, 3140, 3908)

    it('draws whole rows from 700px above it to 700px below', () => {
      expect(getRange(drawn)).toEqual({ start: 7 * 4, end: 15 * 4 })
    })

    it('leaves the height of the other rows above and below', () => {
      expect(getHeights(drawn)).toEqual({ heightAbove: 7 * 314, heightBelow: 10 * 314 })
    })
  })

  it('draws to the last photo, with no height below, when the screen is at the end', () => {
    const drawn = DrawnPhotos.build(rows, 7100, 7868)

    expect(drawn.end).toBe(98)
    expect(drawn.heightBelow).toBe(0)
  })

  it('draws none, with no height below, when there are no photos', () => {
    const drawn = DrawnPhotos.build(new GridRows(0, 4), 0, 768)

    expect(getRange(drawn)).toEqual({ start: 0, end: 0 })
    expect(drawn.heightBelow).toBe(0)
  })

  describe('when the photos are in months', () => {
    // Four rows in each of three months, whose last row holds 1 photo. A month is 58 + 4 * 314 high.
    const monthly = new GridRows(39, 4, [0, 13, 26])

    it('leaves the space above a heading, and draws to the end of a short row', () => {
      const drawn = DrawnPhotos.build(monthly, 1314 + 700, 1314 + 600)

      expect(getRange(drawn)).toEqual({ start: 13, end: 26 })
      expect(drawn.heightAbove).toBe(1314)
    })

    it('leaves the height of the headings below as well', () => {
      expect(DrawnPhotos.build(monthly, 0, 0).heightBelow).toBe(2 * 1314 + 314)
    })
  })

  describe('equals', () => {
    const drawn = DrawnPhotos.build(rows, 3140, 3908)

    it.each([
      ['true for the same range', DrawnPhotos.build(rows, 3141, 3909), true],
      ['false for another start', DrawnPhotos.build(rows, 2800, 3908), false],
      ['false for another end', DrawnPhotos.build(rows, 3140, 4300), false],
      ['false for other rows', DrawnPhotos.build(new GridRows(97, 4), 3140, 3908), false],
    ])('is %s', (_, other, isEqual) => {
      expect(drawn.equals(other)).toBe(isEqual)
    })
  })
})
