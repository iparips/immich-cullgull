import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aGridListing } from '../../../../../testUtils/a-grid-listing'
import { stubGridLayout } from '../../../../../testUtils/fake-layout'
import { GridPlace } from '../grid-place'
import { GridScroller } from '../grid-scroller'

const GRID_TOP = 100
const ROW_HEIGHT = 314
const photoIds = Array.from({ length: 100 }, (_, index) => `${index}`)
const listing = aGridListing(photoIds)

describe('GridScroller', () => {
  let removeLayout: () => void
  let list: HTMLElement
  let scroller: GridScroller

  const changeColumns = (columnCount: number) => {
    const { scrollY } = window
    removeLayout()
    removeLayout = stubGridLayout(columnCount)
    window.scrollTo(0, scrollY)
  }
  const changeCellHeight = (height: number) =>
    list.style.setProperty('--cell-height', `${height}px`)
  const userScrollsTo = (top: number, focusedId: string) => {
    window.scrollTo(0, top)
    return scroller.follow(list, listing, focusedId)
  }

  beforeEach(() => {
    removeLayout = stubGridLayout(4)
    list = document.createElement('ul')
    list.className = 'grid'
    document.body.append(list)
    scroller = new GridScroller()
  })

  afterEach(() => {
    removeLayout()
    vi.unstubAllGlobals()
    document.body.replaceChildren()
  })

  describe('settle, with a new focus', () => {
    it('scrolls to a photo far down, and returns rows that hold it', () => {
      const { start, end } = scroller.settle(list, listing, '80')

      // Photo 80 is in row 20. Its cell ends 16px above the end of the window.
      expect(window.scrollY).toBe(GRID_TOP + 20 * ROW_HEIGHT + 304 + 16 - 768)
      expect({ start, end }).toEqual({ start: 64, end: 96 })
    })

    it('does not scroll when nothing has the focus', () => {
      scroller.settle(list, listing, '0')
      window.scrollTo(0, 3000)

      scroller.settle(list, listing, null)

      expect(window.scrollY).toBe(3000)
    })
  })

  describe('settle, with a new focus above the window, under a month', () => {
    // Months at 0 and 38, so photo 38 starts row 10, below two headings of 58px.
    const byMonth = aGridListing(photoIds, [0, 38])
    const cellTop = GRID_TOP + 10 * ROW_HEIGHT + 2 * 58

    beforeEach(() => {
      scroller.settle(list, byMonth, '90')
    })

    it('brings the heading into view for the first row of the month', () => {
      scroller.settle(list, byMonth, '39')

      expect(window.scrollY).toBe(cellTop - 58 - 8)
    })

    it('leaves 8px above the cell for a later row', () => {
      scroller.settle(list, byMonth, '42')

      expect(window.scrollY).toBe(cellTop + ROW_HEIGHT - 8)
    })
  })

  describe('settle, with the same focus', () => {
    it('leaves the page alone when nothing changed, though the user scrolled the focus away', () => {
      scroller.settle(list, listing, '0')
      userScrollsTo(3000, '0')

      scroller.settle(list, listing, '0')

      expect(window.scrollY).toBe(3000)
    })

    it('leaves the page alone when nothing changed, though the focus is close to the edge', () => {
      const closeToTop = GRID_TOP + 10 * ROW_HEIGHT - 2
      scroller.settle(list, listing, '40')
      userScrollsTo(closeToTop, '40')

      scroller.settle(list, listing, '40')

      expect(window.scrollY).toBe(closeToTop)
    })

    it('leaves the page alone after a scroll whose event is still to come', () => {
      scroller.settle(list, listing, '0')
      window.scrollTo(0, 3000)

      scroller.settle(list, listing, '0')

      expect(window.scrollY).toBe(3000)
    })

    describe('when the focused photo was on screen', () => {
      beforeEach(() => {
        scroller.settle(list, listing, '40')
        userScrollsTo(GRID_TOP + 10 * ROW_HEIGHT - 200, '40')
      })

      it('keeps it at its height when the columns change', () => {
        changeColumns(5)

        scroller.settle(list, listing, '40')

        expect(window.scrollY).toBe(GRID_TOP + 8 * ROW_HEIGHT - 200)
      })

      it('scrolls it into view when the window gets shorter', () => {
        vi.stubGlobal('innerHeight', 400)

        scroller.settle(list, listing, '40')

        expect(window.scrollY).toBe(GRID_TOP + 10 * ROW_HEIGHT + 304 + 16 - 400)
      })
    })

    describe('when the focused photo was off screen', () => {
      beforeEach(() => {
        scroller.settle(list, listing, '0')
        userScrollsTo(GRID_TOP + 10 * ROW_HEIGHT - 20, '0')
      })

      it('keeps the top row at its height when photos above it go', () => {
        scroller.settle(list, aGridListing([photoIds[0], ...photoIds.slice(9)]), '0')

        expect(window.scrollY).toBe(GRID_TOP + 8 * ROW_HEIGHT - 20)
      })

      it('stays put when the photo it held has gone', () => {
        const withoutHeld = photoIds.filter((id) => id !== '40')

        scroller.settle(list, aGridListing(withoutHeld), '0')

        expect(window.scrollY).toBe(GRID_TOP + 10 * ROW_HEIGHT - 20)
      })
    })

    describe('when cells shrink, with the focused photo out of sight', () => {
      beforeEach(() => {
        changeCellHeight(624)
        scroller.settle(list, listing, '80')
      })

      it.each([
        ['keeps the first photo in sight partly shown, by the same share of its cell', 10],
        ['does so in the first row too, whose top has not moved', 0],
      ])('%s', (_, row) => {
        userScrollsTo(GRID_TOP + row * 634 + 468, '80')
        changeCellHeight(304)

        scroller.settle(list, listing, '80')

        // Three quarters of the cell stay above the window.
        expect(window.scrollY).toBe(GRID_TOP + row * ROW_HEIGHT + 228)
      })
    })

    it('keeps the focused photo wholly in view when cells grow', () => {
      scroller.settle(list, listing, '40')
      userScrollsTo(GRID_TOP + 10 * ROW_HEIGHT - 400, '40')
      changeCellHeight(624)

      scroller.settle(list, listing, '40')

      expect(window.scrollY).toBe(GRID_TOP + 10 * 634 + 624 + 16 - 768)
    })

    describe('when the page is at the very top', () => {
      it('does not scroll when the header grows', () => {
        scroller.settle(list, listing, '0')
        list.getBoundingClientRect = () => DOMRect.fromRect({ y: GRID_TOP + 41 })

        scroller.settle(list, listing, '0')

        expect(window.scrollY).toBe(0)
      })

      it('scrolls to a focused photo that fewer columns push off screen', () => {
        scroller.settle(list, listing, '7')
        expect(window.scrollY).toBe(0)
        changeColumns(2)

        scroller.settle(list, listing, '7')

        expect(window.scrollY).toBe(GRID_TOP + 3 * ROW_HEIGHT + 304 + 16 - 768)
      })
    })
  })

  describe('settle, with a place to return to', () => {
    // Photo 40 starts row 10, with 20px of it above the window.
    const place = new GridPlace(photoIds, '0', { index: 40, offset: -20 })
    const settleAt = (returnPlace: GridPlace, listedIds: readonly string[] = photoIds) => {
      scroller = new GridScroller(returnPlace)
      return scroller.settle(list, aGridListing(listedIds), '0')
    }

    it('puts the held photo back at its height, from the very top', () => {
      settleAt(place)

      expect(window.scrollY).toBe(GRID_TOP + 10 * ROW_HEIGHT + 20)
    })

    it('puts it back at its height when photos above it have gone', () => {
      settleAt(place, photoIds.slice(8))

      expect(window.scrollY).toBe(GRID_TOP + 8 * ROW_HEIGHT + 20)
    })

    it('holds the photo that follows when the held one has gone', () => {
      settleAt(
        place,
        photoIds.filter((_, index) => index < 36 || index > 40),
      )

      // Photo 41 is now the 36th, which starts row 9.
      expect(window.scrollY).toBe(GRID_TOP + 9 * ROW_HEIGHT + 20)
    })

    it('leaves the page there when only part of a compared photo shows', () => {
      settleAt(place.setCompared(['10', '48']))

      expect(window.scrollY).toBe(GRID_TOP + 10 * ROW_HEIGHT + 20)
    })

    it('scrolls on to the first compared photo when none would show', () => {
      settleAt(place.setCompared(['80', '81']))

      expect(window.scrollY).toBe(GRID_TOP + 20 * ROW_HEIGHT + 304 + 16 - 768)
    })

    it('scrolls to a new focus after that, as without a place', () => {
      settleAt(place)

      scroller.settle(list, listing, '80')

      expect(window.scrollY).toBe(GRID_TOP + 20 * ROW_HEIGHT + 304 + 16 - 768)
    })

    it('does nothing in an empty grid', () => {
      settleAt(place, [])

      expect(window.scrollY).toBe(0)
    })
  })

  describe('follow', () => {
    it('returns the rows now near the screen, without scrolling', () => {
      scroller.settle(list, listing, '0')

      const { start, end } = userScrollsTo(GRID_TOP + 10 * ROW_HEIGHT, '0')

      expect({ start, end }).toEqual({ start: 28, end: 60 })
      expect(window.scrollY).toBe(GRID_TOP + 10 * ROW_HEIGHT)
    })

    it('returns none when there are no photos', () => {
      const { start, end } = scroller.follow(list, aGridListing([]), null)

      expect({ start, end }).toEqual({ start: 0, end: 0 })
    })
  })
})
