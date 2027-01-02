import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aGridListing } from '../../../testUtils/a-grid-listing'
import { stubGridLayout } from '../../../testUtils/fake-grid-layout'
import { GridScreen } from '../grid-screen'

const CELL_HEIGHT = 304

const listing = aGridListing(Array.from({ length: 100 }, (_, index) => `${index}`))

/** The grid with the window's top that far below the top of its first row. */
function measureAt(top: number, cellHeight?: number): GridScreen {
  const list = document.createElement('ul')
  list.className = 'grid'
  if (cellHeight) list.style.setProperty('--cell-height', `${cellHeight}px`)
  document.body.replaceChildren(list)
  list.getBoundingClientRect = () => DOMRect.fromRect({ y: -top })
  return GridScreen.measure(list, listing)
}

describe('GridScreen', () => {
  let removeLayout: () => void

  beforeEach(() => {
    removeLayout = stubGridLayout(4)
  })

  afterEach(() => {
    removeLayout()
    vi.unstubAllGlobals()
    document.body.replaceChildren()
  })

  it('counts the columns the browser fitted, in a grid with no cells', () => {
    expect(measureAt(0).rows.columnCount).toBe(4)
  })

  it('skips a row above the window in finding the first photo shown', () => {
    const lastPixelShown = CELL_HEIGHT - 1

    expect(measureAt(lastPixelShown).findFirstShown()).toBe(0)
    expect(measureAt(lastPixelShown + 1).findFirstShown()).toBe(4)
  })

  it.each([
    ['true at the top of the window', 0, true],
    ['false when cut off at the top', 1, false],
    ["true at the window's end", CELL_HEIGHT - 768, true],
    ["false past the window's end", CELL_HEIGHT - 769, false],
  ])('says a photo is wholly shown: %s', (_, top, isShown) => {
    expect(measureAt(top).isWhollyShown(0)).toBe(isShown)
  })

  it("counts a photo at the window's very top as wholly shown, whatever stands before the list", () => {
    const screenAtTop = measureAt(0)
    const header = document.createElement('header')
    header.getBoundingClientRect = () => DOMRect.fromRect({ height: 40 })
    document.body.prepend(header)

    expect(GridScreen.measure(document.querySelector('ul') as HTMLElement, listing)).toEqual(
      screenAtTop,
    )
    expect(screenAtTop.isWhollyShown(0)).toBe(true)
  })

  it.each([
    ['true for the last pixel in the window', CELL_HEIGHT - 1, 0, true],
    ['false once above the window', CELL_HEIGHT, 0, false],
    ["true for the first pixel at the window's end", -767, 0, true],
    ["false past the window's end", -768, 0, false],
    ['true for a distance that brings it in', -768, 1, true],
  ])('says a photo is partly shown after a scroll: %s', (_, top, distance, isShown) => {
    expect(measureAt(top).isPartlyShownAfter(distance, 0)).toBe(isShown)
  })

  describe('with taller cells', () => {
    const TALLER = 624

    it('reads the cell height off the list', () => {
      expect(measureAt(0, TALLER).rows.cellHeight).toBe(TALLER)
    })

    it('says a photo is cut off where a shorter one would fit', () => {
      expect(measureAt(CELL_HEIGHT - 768, TALLER).isWhollyShown(0)).toBe(false)
    })

    it('says a photo is partly shown where a shorter one would have gone', () => {
      expect(measureAt(CELL_HEIGHT, TALLER).isPartlyShownAfter(0, 0)).toBe(true)
    })

    it('scrolls down until the end of the taller cell shows', () => {
      expect(measureAt(0, TALLER).getScrollTo(200)).toBe(200 + TALLER + 16 - 768)
    })
  })

  describe('with a bar over the top of the window', () => {
    const measureUnderBar = (top: number) => {
      measureAt(top)
      const list = document.querySelector('ul') as HTMLElement
      list.style.setProperty('--covered-height', '56px')
      return GridScreen.measure(list, listing)
    }

    it.each([
      ['true just below the bar', -56, true],
      ['false when the bar covers its top', -55, false],
    ])('says a photo is wholly shown: %s', (_, top, isShown) => {
      expect(measureUnderBar(top).isWhollyShown(0)).toBe(isShown)
    })

    it('scrolls up to 8px below the bar', () => {
      expect(measureUnderBar(0).getScrollTo(0)).toBe(-56 - 8)
    })
  })

  describe('getScrollTo', () => {
    const highest = 8
    const lowest = 768 - 16 - CELL_HEIGHT

    it.each([
      ['is 0 for the highest cell in view', highest, 0],
      ['is 0 for the lowest cell in view', lowest, 0],
      ['scrolls up to 8px below the top', highest - 30, -30],
      ["scrolls down to 16px above the window's end", lowest + 30, 30],
    ])('%s', (_, offset, distance) => {
      expect(measureAt(0).getScrollTo(offset)).toBe(distance)
    })

    it('scrolls up to 8px above the heading when given its height', () => {
      expect(measureAt(0).getScrollTo(20, 58)).toBe(20 - 58 - 8)
    })

    it('puts a cell taller than the window just below the top', () => {
      vi.stubGlobal('innerHeight', 200)

      expect(measureAt(0).getScrollTo(500)).toBe(500 - highest)
    })
  })
})
