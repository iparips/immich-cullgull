import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aGridListing } from '../../../../../testUtils/a-grid-listing'
import { stubGridLayout } from '../../../../../testUtils/fake-layout'
import type { DrawnPhotos } from '../drawn-photos'
import type { GridListing } from '../grid-listing'
import { GridPlace } from '../grid-place'
import { useDrawnPhotos } from '../use-drawn-photos'

const photoIds = Array.from({ length: 100 }, (_, index) => `${index}`)
const listing = aGridListing(photoIds)
const getRange = ({ start, end }: DrawnPhotos) => ({ start, end })

describe('useDrawnPhotos', () => {
  let removeLayout: () => void
  let list: HTMLUListElement

  const renderDrawn = (focusedId = '0') =>
    renderHook(() => useDrawnPhotos({ current: list }, listing, focusedId, null))

  beforeEach(() => {
    removeLayout = stubGridLayout(4)
    list = document.createElement('ul')
    list.className = 'grid'
    document.body.append(list)
  })

  afterEach(() => {
    cleanup()
    removeLayout()
    vi.restoreAllMocks()
    list.remove()
  })

  describe('on the first render', () => {
    it('draws the rows near the top', () => {
      expect(getRange(renderDrawn().result.current)).toEqual({ start: 0, end: 20 })
    })

    it('draws the whole height before it scrolls to a focus far down', () => {
      const results: DrawnPhotos[] = []
      const heights: number[] = []
      vi.spyOn(window, 'scrollBy').mockImplementation(() => {
        const { heightAbove, start, end, heightBelow } = results[results.length - 1]
        heights.push(heightAbove + ((end - start) / 4) * 314 + heightBelow)
      })

      renderHook(() => {
        const drawn = useDrawnPhotos({ current: list }, listing, '80', null)
        results.push(drawn)
      })

      expect(heights[0]).toBe(25 * 314)
    })
  })

  describe('on a scroll', () => {
    it('draws the rows now near the screen, before the event returns', () => {
      const { result } = renderDrawn()

      window.scrollTo(0, 3240)
      window.dispatchEvent(new Event('scroll'))

      expect(getRange(result.current)).toEqual({ start: 28, end: 60 })
    })

    it('returns the same object while the rows are the same', () => {
      const { result } = renderDrawn()
      const before = result.current

      window.scrollTo(0, 1)
      act(() => window.dispatchEvent(new Event('scroll')))

      expect(result.current).toBe(before)
    })
  })

  it('draws for the new number of columns on a resize', () => {
    const { result } = renderDrawn()
    removeLayout()
    removeLayout = stubGridLayout(5)

    act(() => window.dispatchEvent(new Event('resize')))

    expect(getRange(result.current)).toEqual({ start: 0, end: 25 })
  })

  it('draws again when months are turned on', () => {
    const { result, rerender } = renderHook(
      (shown: GridListing) => useDrawnPhotos({ current: list }, shown, '0', null),
      { initialProps: listing },
    )

    rerender(aGridListing(photoIds, [0, 2]))

    expect(getRange(result.current)).toEqual({ start: 0, end: 14 })
  })

  describe('with a place to return to', () => {
    // Photo 80 starts row 20, which was 20px down the window.
    const renderReturning = () => {
      const initialProps = new GridPlace(photoIds, '0', { index: 80, offset: 20 })
      return renderHook(
        (place: GridPlace) => useDrawnPhotos({ current: list }, listing, '0', place),
        { initialProps },
      )
    }

    it('draws the rows there on the first render', () => {
      const { result } = renderReturning()

      expect(window.scrollY).toBe(100 + 20 * 314 - 20)
      expect(getRange(result.current)).toEqual({ start: 68, end: 100 })
    })

    it('does not scroll to another place on a later render', () => {
      const { rerender } = renderReturning()
      const before = window.scrollY

      rerender(new GridPlace(photoIds, '0', { index: 0, offset: 100 }))

      expect(window.scrollY).toBe(before)
    })
  })

  it('no longer listens to the window once unmounted', () => {
    const { unmount } = renderDrawn()
    unmount()
    const measureSpy = vi.mocked(list.getBoundingClientRect).mockClear()

    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new Event('resize'))

    expect(measureSpy).not.toHaveBeenCalled()
  })
})
