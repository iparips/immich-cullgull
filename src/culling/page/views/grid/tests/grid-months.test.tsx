import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PhotoFilter } from '../../../../rules'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { albumGridProps } from '../../../../testUtils/album-grid-props'
import { stubGridLayout } from '../../../../../shared/testUtils/fake-grid-layout'
import { GridArrangement } from '../../../hooks/grid/grid-arrangement'
import { AlbumGrid } from '../album-grid'

const press = (key: string) => fireEvent.keyDown(document.body, { key })
const getFocusedId = () =>
  document.querySelector<HTMLElement>('[aria-current="true"]')?.dataset.photoId
const getHeadings = () => [...document.querySelectorAll('.month-heading')]
/** Every heading's text and photo's ID, in the order drawn. */
const getItems = () =>
  screen.getAllByRole('listitem').map(({ dataset, textContent }) => dataset.photoId ?? textContent)

describe('AlbumGrid grouped by month', () => {
  // Two photos in March and two in April.
  const photos = ['03-14', '03-15', '04-14', '04-15'].map((id) =>
    aPhoto({ id, fileName: `${id}.jpg`, takenAt: `2024-${id}T10:00:00.000Z` }),
  )
  const byMonth = new GridArrangement(new PhotoFilter(), true)
  let removeLayout: () => void

  const renderGrid = (state = aCullState({ photos }), arrangement = byMonth) =>
    render(
      <AlbumGrid {...albumGridProps()} {...{ arrangement, session: aCullSession({ state }) }} />,
    )

  beforeEach(() => {
    removeLayout = stubGridLayout(4)
  })

  afterEach(() => {
    cleanup()
    removeLayout()
  })

  it("has a heading before each month's first photo", () => {
    renderGrid()

    expect(getItems()).toEqual(['March 2024', '03-14', '03-15', 'April 2024', '04-14', '04-15'])
  })

  it('has no heading for a month the filter empties', () => {
    const state = aCullState({ photos, pickedIds: ['04-14'] })
    renderGrid(state, byMonth.setFilter(new PhotoFilter('picked')))

    expect(getItems()).toEqual(['April 2024', '04-14'])
  })

  it('has no heading when not grouped by month', () => {
    renderGrid(aCullState({ photos }), byMonth.toggleByMonth())

    expect(getHeadings()).toEqual([])
  })

  it('draws only the headings near the window, in a long album', () => {
    const long = Array.from({ length: 120 }, (_, index) =>
      aPhoto({ id: `${index}`, takenAt: new Date(Date.UTC(2010, index, 15)).toISOString() }),
    )
    renderGrid(aCullState({ photos: long }))

    act(() => {
      // Each month is a heading of 58px and a row of 314px.
      window.scrollTo(0, 100 + 60 * 372)
      window.dispatchEvent(new Event('scroll'))
    })

    expect(getHeadings().map(({ textContent }) => textContent)).toEqual([
      'November 2014',
      'December 2014',
      'January 2015',
      'February 2015',
      'March 2015',
      'April 2015',
    ])
  })

  it('passes a heading by with the right arrow, and with the down arrow', () => {
    renderGrid()

    press('ArrowRight')
    press('ArrowRight')
    expect(getFocusedId()).toBe('04-14')

    press('ArrowUp')
    press('ArrowDown')
    expect(getFocusedId()).toBe('04-14')
  })

  it('selects a range over a heading with Shift and a click', () => {
    renderGrid()

    fireEvent.click(screen.getByAltText('03-15.jpg'))
    fireEvent.click(screen.getByAltText('04-14.jpg'), { shiftKey: true })

    expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(2)
  })

  it('does nothing when a heading is clicked', () => {
    renderGrid()

    fireEvent.click(screen.getByText('April 2024'))

    expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(0)
    expect(getFocusedId()).toBe('03-14')
  })
})
