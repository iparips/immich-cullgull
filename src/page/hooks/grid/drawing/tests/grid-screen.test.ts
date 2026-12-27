import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { stubGridLayout } from '../../../../../testUtils/fake-layout'
import { GridScreen } from '../grid-screen'

const TOOLBAR_HEIGHT = 50
const CELL_HEIGHT = 304

/** The grid after a toolbar, with the window's top that far below the top of the first row. */
function measureAt(top: number): GridScreen {
  const [toolbar, list] = [document.createElement('div'), document.createElement('ul')]
  list.className = 'grid'
  document.body.replaceChildren(toolbar, list)
  toolbar.getBoundingClientRect = () => DOMRect.fromRect({ height: TOOLBAR_HEIGHT })
  list.getBoundingClientRect = () => DOMRect.fromRect({ y: -top })
  return GridScreen.measure(list, 100)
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

  it('skips a row that the toolbar covers in finding the first photo shown', () => {
    const lastPixelShown = CELL_HEIGHT - TOOLBAR_HEIGHT - 1

    expect(measureAt(lastPixelShown).findFirstShown()).toBe(0)
    expect(measureAt(lastPixelShown + 1).findFirstShown()).toBe(4)
  })

  it.each([
    ['true just below the toolbar', -TOOLBAR_HEIGHT, true],
    ['false under the toolbar', 1 - TOOLBAR_HEIGHT, false],
    ["true at the window's end", CELL_HEIGHT - 768, true],
    ["false past the window's end", CELL_HEIGHT - 769, false],
  ])('says a photo is wholly shown: %s', (_, top, isShown) => {
    expect(measureAt(top).isWhollyShown(0)).toBe(isShown)
  })

  it.each([
    ['true for the last pixel below the toolbar', CELL_HEIGHT - TOOLBAR_HEIGHT - 1, 0, true],
    ['false once under the toolbar', CELL_HEIGHT - TOOLBAR_HEIGHT, 0, false],
    ["true for the first pixel at the window's end", -767, 0, true],
    ["false past the window's end", -768, 0, false],
    ['true for a distance that brings it in', -768, 1, true],
  ])('says a photo is partly shown after a scroll: %s', (_, top, distance, isShown) => {
    expect(measureAt(top).isPartlyShownAfter(distance, 0)).toBe(isShown)
  })

  describe('getScrollTo', () => {
    const highest = TOOLBAR_HEIGHT + 8
    const lowest = 768 - 16 - CELL_HEIGHT

    it.each([
      ['is 0 for the highest cell in view', highest, 0],
      ['is 0 for the lowest cell in view', lowest, 0],
      ['scrolls up to 8px below the toolbar', highest - 30, -30],
      ["scrolls down to 16px above the window's end", lowest + 30, 30],
    ])('%s', (_, offset, distance) => {
      expect(measureAt(0).getScrollTo(offset)).toBe(distance)
    })

    it('puts a cell taller than the window just below the toolbar', () => {
      vi.stubGlobal('innerHeight', 200)

      expect(measureAt(0).getScrollTo(500)).toBe(500 - highest)
    })
  })
})
