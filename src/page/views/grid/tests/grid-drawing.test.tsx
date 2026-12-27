import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { CullState } from '../../../../culling'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aGroup } from '../../../../testUtils/a-group'
import { aPhoto } from '../../../../testUtils/a-photo'
import { stubGridLayout } from '../../../../testUtils/fake-layout'
import { GridPlace } from '../../../hooks/grid/drawing/grid-place'
import { AlbumGrid } from '../album-grid'

const getDrawnIds = () => screen.getAllByRole('listitem').map((cell) => cell.dataset.photoId)
const getSelectedIds = () =>
  [...document.querySelectorAll<HTMLElement>('[aria-selected="true"]')].map(
    (cell) => cell.dataset.photoId,
  )
const scrollTo = (top: number) =>
  act(() => {
    window.scrollTo(0, top)
    window.dispatchEvent(new Event('scroll'))
  })
const getFocusedId = () =>
  document.querySelector<HTMLElement>('[aria-current="true"]')?.dataset.photoId
const chooseNewestFirst = () =>
  fireEvent.change(screen.getByLabelText('Sort photos'), { target: { value: 'newest' } })

const lastId = '999'
const photos = Array.from({ length: 1000 }, (_, index) =>
  aPhoto({
    id: `${index}`,
    fileName: `${index}.jpg`,
    takenAt: new Date(Date.UTC(2026, 4, 1) + index).toISOString(),
  }),
)

interface TestGridProps {
  initial: CullState
  viewedId?: string
  returnPlace?: GridPlace
}

/** Keeps the changed state, as the session does. */
function TestGrid({ initial, ...fields }: TestGridProps) {
  const [state, setState] = useState(initial)
  const session = aCullSession({ state, update: (changeFn) => setState(changeFn) })
  return (
    <AlbumGrid
      session={session}
      viewedId={null}
      returnPlace={null}
      onLeave={vi.fn()}
      isUnpickedOnly={false}
      year={null}
      onYearChange={vi.fn()}
      canDeleteUnpicked
      onCompare={vi.fn()}
      onView={vi.fn()}
      onToggleUnpicked={vi.fn()}
      {...fields}
    />
  )
}

describe('AlbumGrid with more photos than fit near the screen', () => {
  let removeLayout: () => void

  beforeEach(() => {
    removeLayout = stubGridLayout(4)
  })

  afterEach(() => {
    cleanup()
    removeLayout()
  })

  it('draws the first photos only, and gives the list the height of the rest', () => {
    render(<TestGrid initial={aCullState({ photos })} />)

    const { style } = screen.getByRole('list')
    expect(getDrawnIds()).toEqual(photos.slice(0, 20).map(({ id }) => id))
    expect(style.getPropertyValue('--height-above')).toBe('0px')
    expect(style.getPropertyValue('--height-below')).toBe(`${245 * 314}px`)
  })

  it('gives every row the height and gap of GridRows', () => {
    render(<TestGrid initial={aCullState({ photos })} />)

    const { gridAutoRows, rowGap } = screen.getByRole('list').style
    expect({ gridAutoRows, rowGap }).toEqual({ gridAutoRows: '304px', rowGap: '10px' })
  })

  it('draws the photo it starts at, far down, with the focus', () => {
    render(<TestGrid initial={aCullState({ photos })} viewedId={lastId} />)

    expect(getFocusedId()).toBe(lastId)
  })

  it('draws the new first photo with the focus in a new order, though scrolled away', () => {
    render(<TestGrid initial={aCullState({ photos })} />)
    scrollTo(30_000)

    chooseNewestFirst()

    expect(getFocusedId()).toBe(lastId)
    expect(getDrawnIds()[0]).toBe(lastId)
  })

  it('draws the next photo with the focus on an arrow key, though scrolled away', () => {
    render(<TestGrid initial={aCullState({ photos })} />)
    scrollTo(30_000)
    expect(getFocusedId()).toBeUndefined()

    fireEvent.keyDown(document.body, { key: 'ArrowRight' })

    expect(getFocusedId()).toBe('1')
  })

  describe('with a place to return to, and a selected group elsewhere', () => {
    const photoIds = photos.map(({ id }) => id)
    // Photo 400 starts row 100, which was 20px down the window.
    const place = new GridPlace(photoIds, '0', { index: 400, offset: 20 }, ['405'])
    const renderReturning = (groupIds: string[]) => {
      const groups = [aGroup({ photoIds: groupIds, isMadeByHand: true })]
      const initial = aCullState({ photos, groups, currentIndex: 0 })
      render(<TestGrid initial={initial} returnPlace={place} />)
    }

    it('shows the place, and leaves the focus there', () => {
      renderReturning(['900', '901'])

      expect(window.scrollY).toBe(100 + 100 * 314 - 20)
      expect(getFocusedId()).toBe('405')
    })

    it('goes to the first photo of another group that "Auto group" selects', () => {
      renderReturning(['900', '901'])

      fireEvent.keyDown(document.body, { key: 'a' })

      expect(getFocusedId()).toBe('0')
    })

    it('stays put when "Auto group" selects a group with the same first photo', () => {
      renderReturning(['0', '1'])
      const before = window.scrollY

      fireEvent.keyDown(document.body, { key: 'a' })

      expect(getFocusedId()).toBe('405')
      expect(window.scrollY).toBe(before)
    })

    it('goes to the first photo of a new order', () => {
      renderReturning(['900', '901'])

      chooseNewestFirst()

      expect(getFocusedId()).toBe(lastId)
      expect(getDrawnIds()[0]).toBe(lastId)
    })
  })

  it('stops loading the thumbnails scrolled past', () => {
    render(<TestGrid initial={aCullState({ photos })} />)
    const image = screen.getByAltText('0.jpg')

    scrollTo(30_000)

    expect(image.hasAttribute('src')).toBe(false)
  })

  it('selects the photos not drawn between a click and a far one with Shift', () => {
    render(<TestGrid initial={aCullState({ photos })} />)
    fireEvent.click(screen.getByAltText('0.jpg'))
    scrollTo(30_000)
    fireEvent.click(screen.getAllByRole('img')[0], { shiftKey: true })

    scrollTo(0)

    expect(getSelectedIds()).toEqual(getDrawnIds())
  })
})

describe('AlbumGrid while photos are being trashed', () => {
  afterEach(cleanup)

  it('leaves the order and the focus alone', () => {
    const session = aCullSession({ isMoving: true })
    render(
      <AlbumGrid
        {...{ session, viewedId: null, isUnpickedOnly: false, year: null, canDeleteUnpicked: true }}
        {...{ onYearChange: vi.fn(), onCompare: vi.fn(), onView: vi.fn() }}
        {...{ onToggleUnpicked: vi.fn(), onLeave: vi.fn(), returnPlace: null }}
      />,
    )

    chooseNewestFirst()

    expect(session.update).not.toHaveBeenCalled()
    expect(getFocusedId()).toBe('a')
  })
})
