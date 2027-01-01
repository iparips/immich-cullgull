import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CullState } from '../../../../rules'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aGroup } from '../../../../testUtils/a-group'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { albumGridProps } from '../../../../testUtils/album-grid-props'
import { stubGridLayout } from '../../../../../shared/testUtils/fake-grid-layout'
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
const onView = vi.fn()
const renderGrid = (session: CullSession, fields: Partial<ComponentProps<typeof AlbumGrid>> = {}) =>
  render(<AlbumGrid {...albumGridProps()} {...{ session, onCompare, onView }} {...fields} />)

describe('AlbumGrid', () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('shows the file size of each photo that has one', () => {
    const photos = [aPhoto({ id: 'a', fileSizeBytes: 4_213_554 }), aPhoto({ id: 'b' })]
    renderGrid(aCullSession({ state: aCullState({ photos }) }))

    const sizes = [...document.querySelectorAll('.file-size')]
    expect(sizes.map((size) => [size.closest('li')?.dataset.photoId, size.textContent])).toEqual([
      ['a', '4.21 MB'],
    ])
  })

  describe('marking', () => {
    it('picks the focused photo with P, and others from their buttons', () => {
      const session = aCullSession()
      renderGrid(session)

      press('p')
      fireEvent.click(screen.getAllByText('Pick')[1])
      fireEvent.click(screen.getAllByText('Cull')[2])

      expect(vi.mocked(session.toggleMark).mock.calls).toEqual([
        ['a', 'picked'],
        ['b', 'picked'],
        ['c', 'culled'],
      ])
    })

    it('undoes with Z', () => {
      const session = aCullSession()
      renderGrid(session)

      press('z')

      expect(session.undo).toHaveBeenCalledOnce()
    })

    it.each([
      ['the focused photo, and keeps another selected', ['c'], ['a'], 1],
      ['the focused photo, and clears it when it is the one selected', ['a'], ['a'], 0],
      [
        'several selected, though another has the focus, and clears them',
        ['b', 'c'],
        ['b', 'c'],
        0,
      ],
    ])('culls with X %s', (_, selected, culled, keptCount) => {
      const session = aCullSession()
      renderGrid(session)
      selected.forEach((id) => fireEvent.click(screen.getByAltText(`${id}.jpg`)))
      press('ArrowLeft')
      press('ArrowLeft')

      press('x')

      expect(vi.mocked(session.cull).mock.calls).toEqual([[culled]])
      expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(keptCount)
    })

    it('does nothing when the album is empty', () => {
      const session = aCullSession({ state: aCullState({ photos: [] }) })
      renderGrid(session)

      press('p')
      press('ArrowDown')

      expect(session.toggleMark).not.toHaveBeenCalled()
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
      const removeLayout = stubGridLayout(2)
      renderGrid(aCullSession())

      press('ArrowDown')
      expect(getFocusedId()).toBe('c')
      press('ArrowUp')
      expect(getFocusedId()).toBe('a')
      removeLayout()
    })

    it('starts at the current group', () => {
      const groups = [aGroup({ photoIds: ['b', 'c'] })]
      renderGrid(aCullSession({ state: aCullState({ groups, currentIndex: 0 }) }))

      expect(getFocusedId()).toBe('b')
    })
  })

  describe('grouping', () => {
    it('groups with G the photos selected with Space and by click', () => {
      const session = aCullSession()
      renderGrid(session)

      press(' ')
      fireEvent.click(screen.getByAltText('c.jpg'))
      press('g')

      expect(getUpdatedState(session).groups).toEqual([
        { photoIds: ['a', 'c'], isMadeByHand: true, id: expect.any(String) },
      ])
      expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(0)
    })

    it.each([
      ['its button', () => fireEvent.click(screen.getByText('Archive the 2 selected (Shift+A)'))],
      ['Shift+A', () => fireEvent.keyDown(document.body, { key: 'A', shiftKey: true })],
    ])('archives the photos selected with %s', (_, actFn) => {
      const session = aCullSession()
      renderGrid(session)

      fireEvent.click(screen.getByAltText('a.jpg'))
      fireEvent.click(screen.getByAltText('c.jpg'))
      actFn()

      expect(vi.mocked(session.archivePhotos).mock.calls).toEqual([[['a', 'c']]])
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

      fireEvent.change(screen.getByLabelText(/^Auto group tolerance/), { target: { value: gap } })
      press('a')

      expect(getGroupedIds(getUpdatedState(session))).toEqual(expected)
    })

    it('groups by time from its button', () => {
      const session = aCullSession()
      renderGrid(session)

      fireEvent.click(screen.getByText('Auto group (A)'))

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

  it('starts at the photo last seen alone, before the current group', () => {
    const groups = [aGroup({ photoIds: ['a', 'b'] })]
    renderGrid(aCullSession({ state: aCullState({ groups, currentIndex: 0 }) }), { viewedId: 'c' })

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

    it('opens the first group from its button when no group is selected', () => {
      const groups = [aGroup({ photoIds: ['a'] }), aGroup({ photoIds: ['b', 'c'] })]
      const session = aCullSession({ state: aCullState({ groups }) })
      renderGrid(session)

      fireEvent.click(screen.getByText('Compare next group (Enter)'))

      expect(session.update).not.toHaveBeenCalled()
      expect(onCompare.mock.calls).toEqual([['a']])
    })

    it('does nothing with Enter while photos are being trashed', () => {
      const state = aCullState({ groups: [aGroup()], currentIndex: 0 })
      renderGrid(aCullSession({ state, isMoving: true }))

      press('Enter')

      expect(onCompare).not.toHaveBeenCalled()
    })
  })

  it('marks a video, and leaves its other albums to the menu', () => {
    const photos = [aPhoto({ id: 'a', isVideo: true })]
    const otherAlbums = { a: [{ id: 'album-2', name: 'Photo Frame' }] }

    renderGrid(aCullSession({ state: aCullState({ photos }), otherAlbums }))

    expect(screen.queryByText(/Photo Frame/)).toBeNull()
    expect(screen.getByText('Video')).toBeTruthy()
  })
})
