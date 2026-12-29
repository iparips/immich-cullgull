import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { albumGridProps } from '../../../../testUtils/album-grid-props'
import { stubGridLayout } from '../../../../testUtils/fake-layout'
import { ThumbnailSize } from '../../../hooks/grid/thumbnails/thumbnail-size'
import { ThumbnailSizeRepository } from '../../../hooks/grid/thumbnails/thumbnail-size-repository'
import { AlbumGrid } from '../album-grid'

const GRID_TOP = 100
const photos = Array.from({ length: 1000 }, (_, index) => aPhoto({ id: `${index}` }))

const renderGrid = (viewedId: string | null = null) => {
  const session = aCullSession({ state: aCullState({ photos }) })
  render(<AlbumGrid {...albumGridProps()} {...{ session, viewedId }} />)
}
const getSizes = () => {
  const { style } = screen.getByRole('list')
  return ['--cell-height', '--image-height', '--column-width'].map((name) =>
    style.getPropertyValue(name),
  )
}
const countPreviews = () => document.querySelectorAll('img[src*="preview"]').length
const moveToLargest = () =>
  fireEvent.change(screen.getByLabelText('Thumbnail size'), { target: { value: '480' } })

describe('AlbumGrid with a thumbnail size', () => {
  let removeLayout: () => void

  beforeEach(() => {
    removeLayout = stubGridLayout(4)
  })

  afterEach(() => {
    cleanup()
    removeLayout()
    vi.unstubAllGlobals()
  })

  it('opens at the size stored, in the heights and width it gives the list', () => {
    ThumbnailSizeRepository.save(new ThumbnailSize(320))

    renderGrid()

    expect(getSizes()).toEqual(['464px', '320px', '380px'])
  })

  it('loads previews at a size whose thumbnails only a denser screen would stretch', () => {
    vi.stubGlobal('devicePixelRatio', 2)
    ThumbnailSizeRepository.save(new ThumbnailSize(176))

    renderGrid()

    expect(countPreviews()).toBe(screen.getAllByRole('listitem').length)
  })

  describe('with the slider moved to the largest', () => {
    it('gives the list the new heights and column width', () => {
      renderGrid()

      moveToLargest()

      expect(getSizes()).toEqual(['624px', '480px', '570px'])
    })

    it('draws fewer photos', () => {
      renderGrid()
      const countBefore = screen.getAllByRole('listitem').length

      moveToLargest()

      expect(screen.getAllByRole('listitem').length).toBeLessThan(countBefore)
    })

    it('keeps the focused photo at its height in the window', () => {
      renderGrid('400')
      // Photo 400 starts row 100, now 50px down the window.
      act(() => {
        window.scrollTo(0, GRID_TOP + 100 * 314 - 50)
        window.dispatchEvent(new Event('scroll'))
      })

      moveToLargest()

      expect(window.scrollY).toBe(GRID_TOP + 100 * 634 - 50)
    })

    it('loads previews', () => {
      renderGrid()
      expect(countPreviews()).toBe(0)

      moveToLargest()

      expect(countPreviews()).toBe(screen.getAllByRole('listitem').length)
    })
  })
})
