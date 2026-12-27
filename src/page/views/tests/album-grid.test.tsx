import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CullState } from '../../../culling'
import { aCullSession, aCullState } from '../../../testUtils/a-cull-session'
import { aGroup } from '../../../testUtils/a-group'
import { aPhoto } from '../../../testUtils/a-photo'
import type { CullSession } from '../../session/cull-session'
import { AlbumGrid } from '../album-grid'

const press = (key: string) => fireEvent.keyDown(document.body, { key })
const getFocusedId = () =>
  document.querySelector<HTMLElement>('[aria-current="true"]')?.dataset.photoId
/** The state the grid's last update would leave the session in. */
const getUpdatedState = (session: CullSession): CullState =>
  vi.mocked(session.update).mock.lastCall?.[0](session.state) as CullState
const getGroupedIds = ({ groups }: CullState) => groups.map(({ photoIds }) => photoIds)

describe('AlbumGrid', () => {
  afterEach(cleanup)

  describe('picking', () => {
    it.each([
      [[], true],
      [['a'], false],
    ])('sets the focused photo picked with P, when the picks are %j', (pickedIds, isPicked) => {
      const session = aCullSession({ state: aCullState({ pickedIds }) })
      render(<AlbumGrid session={session} />)

      press('p')

      expect(session.setPicked).toHaveBeenCalledWith('a', isPicked)
    })

    it('picks a photo from its button', () => {
      const session = aCullSession()
      render(<AlbumGrid session={session} />)

      fireEvent.click(screen.getAllByText('Pick')[1])

      expect(session.setPicked).toHaveBeenCalledWith('b', true)
    })

    it('does nothing when the album is empty', () => {
      const session = aCullSession({ state: aCullState({ photos: [] }) })
      render(<AlbumGrid session={session} />)

      press('p')
      press('ArrowDown')

      expect(session.setPicked).not.toHaveBeenCalled()
    })
  })

  describe('moving the focus', () => {
    it('follows the arrow keys and stops at either end', () => {
      render(<AlbumGrid session={aCullSession()} />)

      press('ArrowLeft')
      expect(getFocusedId()).toBe('a')
      press('ArrowRight')
      press('ArrowRight')
      press('ArrowRight')
      expect(getFocusedId()).toBe('c')
    })

    it('moves a whole row with the up and down arrows', () => {
      render(<AlbumGrid session={aCullSession()} />)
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
      render(
        <AlbumGrid session={aCullSession({ state: aCullState({ groups, currentIndex: 0 }) })} />,
      )

      expect(getFocusedId()).toBe('b')
    })
  })

  describe('grouping', () => {
    it('groups the photos selected with Space and by click', () => {
      const session = aCullSession()
      render(<AlbumGrid session={session} />)

      press(' ')
      fireEvent.click(screen.getByAltText('c.jpg'))
      fireEvent.click(screen.getByText('Group the 2 selected (G)'))

      expect(getUpdatedState(session).groups).toEqual([
        aGroup({ photoIds: ['a', 'c'], isMadeByHand: true }),
      ])
      expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(0)
    })

    it('takes a photo out of the selection when it is selected again, or Escape clears it', () => {
      render(<AlbumGrid session={aCullSession()} />)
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
      render(<AlbumGrid session={session} />)

      fireEvent.change(screen.getByLabelText('Gap in seconds'), { target: { value: gap } })
      press('a')

      expect(getGroupedIds(getUpdatedState(session))).toEqual(expected)
    })

    it('groups by time from its button', () => {
      const session = aCullSession()
      render(<AlbumGrid session={session} />)

      fireEvent.click(screen.getByText('Group by time (A)'))

      expect(getGroupedIds(getUpdatedState(session))).toEqual([['a', 'b', 'c']])
    })

    it('makes no group with G when nothing is selected', () => {
      const session = aCullSession()
      render(<AlbumGrid session={session} />)

      press('g')

      expect(getGroupedIds(getUpdatedState(session))).toEqual([])
    })

    it("selects a photo's group from its label", () => {
      const groups = [aGroup({ photoIds: ['a'] }), aGroup({ photoIds: ['b', 'c'] })]
      const session = aCullSession({ state: aCullState({ groups }) })
      render(<AlbumGrid session={session} />)

      fireEvent.click(screen.getAllByText('Group 2')[0])

      expect(getUpdatedState(session).currentIndex).toBe(1)
    })

    it.each([
      [[], null, 'No groups yet'],
      [[aGroup()], null, '1 groups, none selected'],
      [[aGroup()], 0, 'Group 1 of 1 selected, 2 photos'],
    ])('says which of the groups %j is selected', (groups, currentIndex, text) => {
      const state = aCullState({ groups, currentIndex })

      render(<AlbumGrid session={aCullSession({ state })} />)

      expect(screen.getByText(text)).toBeTruthy()
    })
  })

  it('names the other albums under each photo, and marks a video', () => {
    const photos = [aPhoto({ id: 'a', isVideo: true })]
    const otherAlbumNames = { a: ['Photo Frame'] }

    render(<AlbumGrid session={aCullSession({ state: aCullState({ photos }), otherAlbumNames })} />)

    expect(screen.getByText('Also in Photo Frame')).toBeTruthy()
    expect(screen.getByText('Video')).toBeTruthy()
  })
})
