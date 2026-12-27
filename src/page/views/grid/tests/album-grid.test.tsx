import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CullState } from '../../../../culling'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aGroup } from '../../../../testUtils/a-group'
import { aPhoto } from '../../../../testUtils/a-photo'
import type { CullSession } from '../../../session/cull-session'
import { AlbumGrid } from '../album-grid'

const press = (key: string) => fireEvent.keyDown(document.body, { key })
const getFocusedId = () =>
  document.querySelector<HTMLElement>('[aria-current="true"]')?.dataset.photoId
/** The state the grid's last update would leave the session in. */
const getUpdatedState = (session: CullSession): CullState =>
  vi.mocked(session.update).mock.lastCall?.[0](session.state) as CullState
const getGroupedIds = ({ groups }: CullState) => groups.map(({ photoIds }) => photoIds)

const onCompare = vi.fn()
const onReview = vi.fn()
const onView = vi.fn()
const renderGrid = (session: CullSession, viewedId: string | null = null) =>
  render(<AlbumGrid {...{ session, viewedId, onCompare, onReview, onView }} />)

describe('AlbumGrid', () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  describe('picking', () => {
    it.each([
      [[], true],
      [['a'], false],
    ])('sets the focused photo picked with P, when the picks are %j', (pickedIds, isPicked) => {
      const session = aCullSession({ state: aCullState({ pickedIds }) })
      renderGrid(session)

      press('p')

      expect(session.setPicked).toHaveBeenCalledWith('a', isPicked)
    })

    it('picks a photo from its button', () => {
      const session = aCullSession()
      renderGrid(session)

      fireEvent.click(screen.getAllByText('Pick')[1])

      expect(session.setPicked).toHaveBeenCalledWith('b', true)
    })

    it('does nothing when the album is empty', () => {
      const session = aCullSession({ state: aCullState({ photos: [] }) })
      renderGrid(session)

      press('p')
      press('ArrowDown')

      expect(session.setPicked).not.toHaveBeenCalled()
    })
  })

  describe('moving the focus', () => {
    it('follows the arrow keys and stops at either end', () => {
      renderGrid(aCullSession())

      press('ArrowLeft')
      expect(getFocusedId()).toBe('a')
      press('ArrowRight')
      press('ArrowRight')
      press('ArrowRight')
      expect(getFocusedId()).toBe('c')
    })

    it('moves a whole row with the up and down arrows', () => {
      renderGrid(aCullSession())
      const cells = screen.getAllByRole('listitem')
      cells.forEach((cell, index) =>
        Object.defineProperty(cell, 'offsetTop', { value: index < 2 ? 0 : 200 }),
      )

      press('ArrowDown')
      expect(getFocusedId()).toBe('c')
      press('ArrowUp')
      expect(getFocusedId()).toBe('a')
    })

    it('starts at the current group', () => {
      const groups = [aGroup({ photoIds: ['b', 'c'] })]
      renderGrid(aCullSession({ state: aCullState({ groups, currentIndex: 0 }) }))

      expect(getFocusedId()).toBe('b')
    })
  })

  describe('grouping', () => {
    it('groups the photos selected with Space and by click', () => {
      const session = aCullSession()
      renderGrid(session)

      press(' ')
      fireEvent.click(screen.getByAltText('c.jpg'))
      fireEvent.click(screen.getByText('Group the 2 selected (G)'))

      expect(getUpdatedState(session).groups).toEqual([
        { photoIds: ['a', 'c'], hiddenIds: new Set(), isMadeByHand: true },
      ])
      expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(0)
    })

    it('takes a photo out of the selection when it is selected again, or Escape clears it', () => {
      renderGrid(aCullSession())
      const countSelected = () => document.querySelectorAll('[aria-selected="true"]').length

      press(' ')
      press(' ')
      expect(countSelected()).toBe(0)

      press(' ')
      press('Escape')
      expect(countSelected()).toBe(0)
    })

    it.each([
      ['30', [['a', 'b']]],
      ['', []],
    ])('groups by time with A at a gap of "%s" seconds, or 10 when blank', (gap, expected) => {
      const photos = [0, 20].map((second, index) =>
        aPhoto({ id: 'ab'[index], takenAt: `2026-05-01T10:00:${second || '00'}.000Z` }),
      )
      const session = aCullSession({ state: aCullState({ photos }) })
      renderGrid(session)

      fireEvent.change(screen.getByLabelText('Gap in seconds'), { target: { value: gap } })
      press('a')

      expect(getGroupedIds(getUpdatedState(session))).toEqual(expected)
    })

    it('groups by time from its button', () => {
      const session = aCullSession()
      renderGrid(session)

      fireEvent.click(screen.getByText('Group by time (A)'))

      expect(getGroupedIds(getUpdatedState(session))).toEqual([['a', 'b', 'c']])
    })

    it('makes no group with G when nothing is selected', () => {
      const session = aCullSession()
      renderGrid(session)

      press('g')

      expect(getGroupedIds(getUpdatedState(session))).toEqual([])
    })

    it("selects a photo's group from its label", () => {
      const groups = [aGroup({ photoIds: ['a'] }), aGroup({ photoIds: ['b', 'c'] })]
      const session = aCullSession({ state: aCullState({ groups }) })
      renderGrid(session)

      fireEvent.click(screen.getAllByText('Group 2')[0])

      expect(getUpdatedState(session).currentIndex).toBe(1)
    })

    it.each([
      [[], null, 'No groups yet'],
      [[aGroup()], null, '1 group'],
      [[aGroup(), aGroup()], null, '2 groups'],
      [[aGroup()], 0, 'Group 1 of 1 selected, 2 photos'],
    ])('says which of the groups %j is selected', (groups, currentIndex, text) => {
      const state = aCullState({ groups, currentIndex })

      renderGrid(aCullSession({ state }))

      expect(screen.getByText(text)).toBeTruthy()
    })
  })

  it('selects a range with a click, then Shift and a click', () => {
    renderGrid(aCullSession())

    fireEvent.click(screen.getByAltText('c.jpg'))
    fireEvent.click(screen.getByAltText('a.jpg'), { shiftKey: true })

    expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(3)
  })

  it('opens one photo with F and from its button', () => {
    renderGrid(aCullSession())

    press('f')
    fireEvent.click(screen.getAllByText('View')[1])

    expect(onView.mock.calls).toEqual([['a'], ['b']])
  })

  it('starts at the photo last seen alone, before the current group', () => {
    const groups = [aGroup({ photoIds: ['a', 'b'] })]
    renderGrid(aCullSession({ state: aCullState({ groups, currentIndex: 0 }) }), 'c')

    expect(getFocusedId()).toBe('c')
  })

  it('colours photos by group, and leaves the others plain', () => {
    const groups = [aGroup({ photoIds: ['a', 'b'] })]
    renderGrid(aCullSession({ state: aCullState({ groups, currentIndex: 0 }) }))

    expect(screen.getAllByRole('listitem').map(({ className }) => className)).toEqual([
      'cell grouped group-colour-0 in-group',
      'cell grouped group-colour-0 in-group',
      'cell',
    ])
  })

  describe('comparing', () => {
    it('opens the selected group with Enter', () => {
      const state = aCullState({ groups: [aGroup()], currentIndex: 0 })
      renderGrid(aCullSession({ state }))

      press('Enter')

      expect(onCompare).toHaveBeenCalledOnce()
    })

    it("opens the focused photo's group from its button when no group is selected", () => {
      const groups = [aGroup({ photoIds: ['a'] }), aGroup({ photoIds: ['b', 'c'] })]
      const session = aCullSession({ state: aCullState({ groups }) })
      renderGrid(session)

      press('ArrowRight')
      fireEvent.click(screen.getByText('Compare (Enter)'))

      expect(getUpdatedState(session).currentIndex).toBe(1)
      expect(onCompare).toHaveBeenCalledOnce()
    })

    it('does nothing with Enter while photos are being trashed', () => {
      const state = aCullState({ groups: [aGroup()], currentIndex: 0 })
      renderGrid(aCullSession({ state, isTrashing: true }))

      press('Enter')

      expect(onCompare).not.toHaveBeenCalled()
    })

    it('does nothing with Enter when there are no groups', () => {
      renderGrid(aCullSession())

      press('Enter')

      expect(onCompare).not.toHaveBeenCalled()
    })
  })

  describe('reviewing the unpicked photos', () => {
    it('opens the review with R when a photo is picked', () => {
      renderGrid(aCullSession({ state: aCullState({ pickedIds: ['a'] }) }))

      press('r')

      expect(onReview).toHaveBeenCalledOnce()
    })

    it('disables the button, even from R, and says why when nothing is picked', () => {
      renderGrid(aCullSession())

      press('r')

      expect(onReview).not.toHaveBeenCalled()
      expect(screen.getByText<HTMLButtonElement>('Review the unpicked (R)').disabled).toBe(true)
      expect(screen.getByText('Pick a photo to keep first')).toBeTruthy()
    })
  })

  it('names the other albums under each photo, and marks a video', () => {
    const photos = [aPhoto({ id: 'a', isVideo: true })]
    const otherAlbumNames = { a: ['Photo Frame'] }

    renderGrid(aCullSession({ state: aCullState({ photos }), otherAlbumNames }))

    expect(screen.getByText('Also in Photo Frame')).toBeTruthy()
    expect(screen.getByText('Video')).toBeTruthy()
  })
})
