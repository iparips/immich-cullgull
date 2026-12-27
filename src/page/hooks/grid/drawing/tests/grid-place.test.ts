import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { aGridListing } from '../../../../../testUtils/a-grid-listing'
import { stubGridLayout } from '../../../../../testUtils/fake-layout'
import { GridPlace } from '../grid-place'

describe('GridPlace', () => {
  describe('measure', () => {
    let removeLayout: () => void

    beforeEach(() => {
      removeLayout = stubGridLayout(4)
    })

    afterEach(() => {
      removeLayout()
      document.body.replaceChildren()
    })

    it('holds the first photo of the row in sight at its height, though another has the focus', () => {
      const list = document.createElement('ul')
      list.className = 'grid'
      document.body.replaceChildren(list)
      const photoIds = Array.from({ length: 100 }, (_, index) => `${index}`)
      window.scrollTo(0, 100 + 10 * 314 + 20)

      expect(GridPlace.measure(list, aGridListing(photoIds), '7')).toEqual(
        new GridPlace(photoIds, '7', { index: 40, offset: -20 }),
      )
    })
  })

  const listedIds = ['a', 'b', 'c', 'd', 'e']
  const place = new GridPlace(listedIds, 'e', { index: 2, offset: 50 })

  describe('findHeld', () => {
    it.each([
      ['the held photo while it is listed', listedIds, 'c'],
      ['the next photo still listed when it has gone', ['a', 'b', 'd', 'e'], 'd'],
      ['the last photo left when none follows', ['a', 'b'], 'b'],
      ['null when none is listed', [], null],
    ])('is %s', (_, photoIds, expected) => {
      expect(place.findHeld(photoIds)).toBe(expected)
    })
  })

  describe('findCompared', () => {
    it('is each compared photo, or the one that takes its place', () => {
      expect(place.setCompared(['a', 'b']).findCompared(['a', 'c', 'd'])).toEqual(['a', 'c'])
    })

    it('leaves out a photo that was not listed when the grid was left', () => {
      expect(place.setCompared(['hidden', 'b']).findCompared(listedIds)).toEqual(['b'])
    })
  })

  it('replaces the photos compared, and keeps the rest, in setCompared', () => {
    const compared = place.setCompared(['a']).setCompared(['b'])

    expect(compared).toEqual(new GridPlace(listedIds, 'e', { index: 2, offset: 50 }, ['b']))
  })

  describe('findFocus', () => {
    it("is the first of the compared photos' places", () => {
      expect(place.setCompared(['b', 'c']).findFocus(['a', 'd'])).toBe('d')
    })

    it('is the photo that had the focus when none was compared', () => {
      expect(place.findFocus(listedIds)).toBe('e')
    })
  })
})
