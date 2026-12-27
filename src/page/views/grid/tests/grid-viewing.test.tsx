import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aGroup } from '../../../../testUtils/a-group'
import { aPhoto } from '../../../../testUtils/a-photo'
import { GridPlace } from '../../../hooks/grid/drawing/grid-place'
import type { CullSession } from '../../../session/cull-session'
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

  describe('Enter', () => {
    const groups = [aGroup({ photoIds: ['a', 'b'] }), aGroup({ photoIds: ['c', 'd'] })]
    const renderGroups = (currentIndex: number | null, fields: Partial<CullSession> = {}) => {
      const photos = ['a', 'b', 'x', 'c', 'd'].map((id) => aPhoto({ id, fileName: `${id}.jpg` }))
      const state = aCullState({ photos, groups, currentIndex })
      render(buildGrid({ session: aCullSession({ state, ...fields }) }))
    }

    it('opens one selected photo alone, though it is in the selected group', () => {
      renderGroups(0)

      select('a')
      press('Enter')

      expect(onView.mock.calls).toEqual([[['a']]])
      expect(onCompare).not.toHaveBeenCalled()
    })

    it('opens the selected group when no photo is selected', () => {
      renderGroups(0)

      press('ArrowRight')
      press('ArrowRight')
      press('Enter')

      expect(onCompare.mock.calls).toEqual([[['a', 'b']]])
    })

    it('opens the group after the focused photo when no group is selected', () => {
      renderGroups(null)

      press('ArrowRight')
      press('ArrowRight')
      press('Enter')

      expect(onCompare.mock.calls).toEqual([[['c', 'd']]])
    })

    it('opens the focused photo when there are no groups', () => {
      render(buildGrid())

      press('ArrowRight')
      press('Enter')

      expect(onView.mock.calls).toEqual([[['b']]])
    })

    it.each([
      [['a'], 'Open (Enter)', 'Compare group 2'],
      [['a', 'c'], 'Compare the 2 selected (Enter)', 'Compare group 2'],
      [[], 'Open', 'Compare group 2 (Enter)'],
    ])('is named, with %j selected, on what it opens', (selected, openLabel, groupLabel) => {
      renderGroups(1)

      selected.forEach(select)

      expect(screen.getByText(openLabel)).toBeTruthy()
      expect(screen.getByText(groupLabel)).toBeTruthy()
    })

    it('tells onLeave where the grid is before a view opens', () => {
      const onLeave = vi.fn()
      const { rerender } = render(buildGrid({ onLeave }))
      press('Enter')
      const state = aCullState({ groups: [aGroup()], currentIndex: 0 })
      rerender(buildGrid({ onLeave, session: aCullSession({ state }) }))
      press('Enter')

      const place = new GridPlace(['a', 'b', 'c'], 'a', { index: 0, offset: 0 })
      expect(onLeave.mock.calls).toEqual([[place], [place]])
      const [firstLeave, secondLeave] = onLeave.mock.invocationCallOrder
      expect(firstLeave).toBeLessThan(onView.mock.invocationCallOrder[0])
      expect(secondLeave).toBeLessThan(onCompare.mock.invocationCallOrder[0])
    })
  })

  it('does nothing with F', () => {
    render(buildGrid())

    press('f')

    expect(onView).not.toHaveBeenCalled()
  })

  describe('viewing', () => {
    it('opens the focused photo from its button when none is selected', () => {
      render(buildGrid())

      press('ArrowRight')
      fireEvent.click(screen.getByText('Open (Enter)'))

      expect(onView.mock.calls).toEqual([[['b']]])
    })

    it('has no group to compare when there are none', () => {
      render(buildGrid())

      expect(screen.getByText<HTMLButtonElement>('Compare group').disabled).toBe(true)
    })

    it.each([
      ['its button', () => fireEvent.click(screen.getByText('Compare the 2 selected (Enter)'))],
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

      press('Enter')

      expect(onView).not.toHaveBeenCalled()
      expect(screen.getByText<HTMLButtonElement>('Open (Enter)').disabled).toBe(true)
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
      press('Enter')

      expect(onView.mock.calls).toEqual([[['a']]])
    })

    it('starts at the next unpicked photo when the one last viewed was picked', () => {
      render(buildGrid({ isUnpickedOnly: true, viewedId: 'b' }))

      const focused = document.querySelector<HTMLElement>('[aria-current="true"]')
      expect(focused?.dataset.photoId).toBe('c')
    })
  })
})
