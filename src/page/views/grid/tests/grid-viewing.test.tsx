import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aGroup } from '../../../../testUtils/a-group'
import { AlbumGrid } from '../album-grid'

const press = (key: string) => fireEvent.keyDown(document.body, { key })
const select = (id: string) => fireEvent.click(screen.getByAltText(`${id}.jpg`))
const getShownNames = () => screen.queryAllByRole('img').map((image) => image.getAttribute('alt'))

describe('AlbumGrid', () => {
  const [onCompare, onView, onToggleUnpicked] = [vi.fn(), vi.fn(), vi.fn()]
  const session = aCullSession({ state: aCullState({ pickedIds: ['b'] }) })
  const buildGrid = (fields: Partial<ComponentProps<typeof AlbumGrid>> = {}) => (
    <AlbumGrid
      {...{ session, onCompare, onView, onToggleUnpicked }}
      viewedId={null}
      returnPlace={null}
      onLeave={vi.fn()}
      isUnpickedOnly={false}
      year={null}
      onYearChange={vi.fn()}
      canDeleteUnpicked
      {...fields}
    />
  )

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('has the whole of a file name in its title', () => {
    render(buildGrid())

    expect(screen.getByText('a.jpg').title).toBe('a.jpg')
  })

  it('lists its shortcuts with ?', () => {
    render(buildGrid())

    press('?')

    expect(screen.getByRole('dialog').textContent).toContain('Clear the selection')
  })

  describe('viewing', () => {
    it.each([
      ['F', () => press('f')],
      ['its button', () => fireEvent.click(screen.getByText('View (F)'))],
    ])('opens the focused photo with %s when none is selected', (_, actFn) => {
      render(buildGrid())

      press('ArrowRight')
      actFn()

      expect(onView.mock.calls).toEqual([[['b']]])
    })

    it('opens the selected photo, though another has the focus', () => {
      render(buildGrid())

      select('a')
      press('ArrowRight')
      press('f')

      expect(onView.mock.calls).toEqual([[['a']]])
    })

    it('opens the selected photo with Enter, and the group only from its button', () => {
      const state = aCullState({ groups: [aGroup(), aGroup()], currentIndex: 1 })
      render(buildGrid({ session: aCullSession({ state }) }))

      select('c')
      press('Enter')
      expect(onView.mock.calls).toEqual([[['c']]])
      expect(onCompare).not.toHaveBeenCalled()

      fireEvent.click(screen.getByText('Compare group 2'))
      expect(onCompare).toHaveBeenCalledOnce()
    })

    it('offers no group to compare when there are none', () => {
      render(buildGrid())

      expect(screen.queryByText(/^Compare group/)).toBeNull()
    })

    it.each([
      ['its button', () => fireEvent.click(screen.getByText('Compare the 2 selected (F)'))],
      ['Enter', () => press('Enter')],
    ])('opens every selected photo with %s, making no group', (_, actFn) => {
      render(buildGrid())

      select('c')
      select('a')
      actFn()

      expect(onView.mock.calls).toEqual([[['a', 'c']]])
      expect(session.update).not.toHaveBeenCalled()
    })

    it('opens a photo alone when it is double-clicked, whatever is selected', () => {
      render(buildGrid())

      select('a')
      fireEvent.doubleClick(screen.getByAltText('c.jpg'))

      expect(onView.mock.calls).toEqual([[['c']]])
    })

    it('opens nothing when a button on a photo is double-clicked', () => {
      render(buildGrid())

      fireEvent.doubleClick(screen.getAllByText('Cull')[0])

      expect(onView).not.toHaveBeenCalled()
    })

    it('opens nothing when the album is empty', () => {
      render(buildGrid({ session: aCullSession({ state: aCullState({ photos: [] }) }) }))

      press('f')

      expect(onView).not.toHaveBeenCalled()
      expect(screen.getByText<HTMLButtonElement>('View (F)').disabled).toBe(true)
    })
  })

  describe('showing the unpicked', () => {
    it.each([
      [false, 'Show unpicked (R)', ['a.jpg', 'b.jpg', 'c.jpg']],
      [true, 'Show all (R)', ['a.jpg', 'c.jpg']],
    ])('when it is %s, offers "%s" and lists %j', (isUnpickedOnly, label, names) => {
      render(buildGrid({ isUnpickedOnly }))

      expect(getShownNames()).toEqual(names)
      press('r')
      fireEvent.click(screen.getByText(label))
      expect(onToggleUnpicked).toHaveBeenCalledTimes(2)
    })

    it('no longer has a photo selected once it is not listed', () => {
      const { rerender } = render(buildGrid())
      select('a')
      select('b')

      rerender(buildGrid({ isUnpickedOnly: true }))
      press('f')

      expect(onView.mock.calls).toEqual([[['a']]])
    })

    it('starts at the next unpicked photo when the one last viewed was picked', () => {
      render(buildGrid({ isUnpickedOnly: true, viewedId: 'b' }))

      const focused = document.querySelector<HTMLElement>('[aria-current="true"]')
      expect(focused?.dataset.photoId).toBe('c')
    })
  })
})
