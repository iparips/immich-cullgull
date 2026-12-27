import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PhotoGroup } from '../../../../culling'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aGroup } from '../../../../testUtils/a-group'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../testUtils/a-photo'
import { stubResizeObserver } from '../../../../testUtils/fake-layout'
import type { CullSession } from '../../../session/cull-session'
import { CompareView } from '../compare-view'

const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']
const photos = ids.map((id) => aPhoto({ id, fileName: `${id}.jpg` }))
const press = (key: string, shiftKey = false) => fireEvent.keyDown(document.body, { key, shiftKey })
const getShownNames = () => screen.queryAllByRole('img').map((image) => image.getAttribute('alt'))
const getDeleteButton = () => screen.getByTitle<HTMLButtonElement>('Shift+D')
const getUpdatedGroup = (session: CullSession) =>
  vi.mocked(session.update).mock.lastCall?.[0](session.state).getCurrentGroup()

describe('CompareView', () => {
  const onClose = vi.fn()

  const renderGroup = (
    group: PhotoGroup,
    pickedIds: string[] = [],
    fields: Partial<CullSession> = {},
  ) => {
    const state = aCullState({ photos, pickedIds, groups: [group], currentIndex: 0 })
    const session = aCullSession({ state, ...fields })
    const { api, downloadFullSize } = aPageApi()
    downloadFullSize.mockReturnValue(new Promise(() => {}))
    render(<CompareView api={api} session={session} group={group} onClose={onClose} />)
    return session
  }

  beforeEach(() => {
    vi.clearAllMocks()
    stubResizeObserver()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('shows all six photos of a group of six', () => {
    renderGroup(aGroup({ photoIds: ids.slice(0, 6) }))

    expect(getShownNames()).toEqual(['a.jpg', 'b.jpg', 'c.jpg', 'd.jpg', 'e.jpg', 'f.jpg'])
  })

  describe('changing the group', () => {
    const group = aGroup({ photoIds: ['a', 'b', 'c'], hiddenIds: ['c'] })

    it.each([
      ['H hides', () => press('h'), group.hide('b')],
      ['Shift+H shows', () => press('H', true), group.showAll()],
      ['U ungroups', () => press('u'), group.remove(['b'])],
      ['its button hides', () => fireEvent.click(screen.getByText('Hide (H)')), group.hide('b')],
      [
        'its button shows',
        () => fireEvent.click(screen.getByText('Show all (Shift+H)')),
        group.showAll(),
      ],
      [
        'its button ungroups',
        () => fireEvent.click(screen.getByText('Ungroup (U)')),
        group.remove(['b']),
      ],
    ])('%s the focused photo, or every photo', (_, actFn, expected) => {
      const session = renderGroup(group)

      press('ArrowRight')
      actFn()

      expect(getUpdatedGroup(session)).toEqual(expected)
    })

    it('leaves out the keys for one photo when every photo is hidden', () => {
      const session = renderGroup(aGroup({ photoIds: ['a'], hiddenIds: ['a'] }))

      press('h')
      fireEvent.click(screen.getByText('Hide (H)'))

      expect(getShownNames()).toEqual([])
      expect(session.update).not.toHaveBeenCalled()
    })
  })

  it('keeps the focus on its photo when a hidden one before it is shown again', () => {
    const group = aGroup({ photoIds: ['a', 'b', 'c'] })
    const state = aCullState({ photos, groups: [group], currentIndex: 0 })
    const { api, downloadFullSize } = aPageApi()
    downloadFullSize.mockReturnValue(new Promise(() => {}))
    const view = (shown: PhotoGroup) => (
      <CompareView api={api} session={aCullSession({ state })} group={shown} onClose={onClose} />
    )
    const { rerender } = render(view(group.hide('a')))
    press('ArrowRight')

    rerender(view(group))

    const focused = document.querySelector<HTMLElement>('[aria-current="true"]')
    expect(focused?.dataset.photoId).toBe('c')
  })

  describe('picking', () => {
    it('picks the focused photo with P, and unpicks a photo from its button', () => {
      const session = renderGroup(aGroup({ photoIds: ['a', 'b'] }), ['b'])

      press('p')
      fireEvent.click(screen.getByText('Picked'))
      fireEvent.click(screen.getByAltText('a.jpg'))

      expect(vi.mocked(session.setPicked).mock.calls).toEqual([
        ['a', true],
        ['b', false],
      ])
    })
  })

  describe('deleting the rest', () => {
    const nine = aGroup({ photoIds: ids, hiddenIds: ['g', 'h', 'i'] })

    it('counts the unpicked photos and how many of them are hidden', () => {
      const session = renderGroup(nine, ['a'])

      expect(getDeleteButton().textContent).toBe('Delete the rest (8, 3 hidden)')
      fireEvent.click(getDeleteButton())
      expect(session.trashRestOfGroup).toHaveBeenCalledOnce()
    })

    it.each<[string, string[], Partial<CullSession>]>([
      ['Pick a photo to keep first', [], {}],
      ['Nothing to delete', ids, {}],
      ['Saving picks', ['a'], { hasUnsavedPicks: true }],
      ['Checking other albums', ['a'], { otherAlbumNames: null }],
      ["Immich's trash is off", ['a'], { isTrashOn: false }],
      ['Moving photos to the trash', ['a'], { isTrashing: true }],
    ])('is disabled, even from Shift+D, saying "%s"', (reason, pickedIds, fields) => {
      const session = renderGroup(nine, pickedIds, fields)

      press('D', true)

      expect(session.trashRestOfGroup).not.toHaveBeenCalled()
      expect(getDeleteButton().disabled).toBe(true)
      expect(document.querySelector('.blocker')?.textContent).toBe(reason)
    })
  })

  describe('leaving the group', () => {
    it.each([
      ['N', () => press('n'), 0],
      ['its button', () => fireEvent.click(screen.getByText('Next group (N)')), 0],
      ['Escape', () => press('Escape'), 1],
      ['the back button', () => fireEvent.click(screen.getByText('Back to the grid (Esc)')), 1],
    ])('moves on with %s, and closes only when going back', (_, actFn, closeCount) => {
      const session = renderGroup(aGroup())

      actFn()

      expect(session.moveOn).toHaveBeenCalledOnce()
      expect(onClose).toHaveBeenCalledTimes(closeCount)
    })
  })
})
