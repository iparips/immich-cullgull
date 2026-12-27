import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PhotoGroup } from '../../../../culling'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aGroup } from '../../../../testUtils/a-group'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../testUtils/a-photo'
import { stubResizeObserver } from '../../../../testUtils/fake-layout'
import type { CullSession } from '../../../session/cull-session'
import { LastMove } from '../../../session/moves/last-move'
import { GroupComparison } from '../../../hooks/side-by-side/group-comparison'
import { CompareView } from '../compare-view'

const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']
const photos = ids.map((id) => aPhoto({ id, fileName: `${id}.jpg` }))
const press = (key: string, shiftKey = false) => fireEvent.keyDown(document.body, { key, shiftKey })
const getShownNames = () => screen.queryAllByRole('img').map((image) => image.getAttribute('alt'))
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
    const comparison = new GroupComparison(session, group, vi.fn())
    render(<CompareView {...{ api, session, comparison, onClose }} />)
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

  describe('ungrouping', () => {
    const group = aGroup({ photoIds: ['a', 'b', 'c'] })

    it.each([
      ['U', () => press('u')],
      ['its button', () => fireEvent.click(screen.getByText('Ungroup (U)'))],
    ])('takes the focused photo out of the group with %s', (_, actFn) => {
      const session = renderGroup(group)

      press('ArrowRight')
      actFn()

      expect(getUpdatedGroup(session)).toEqual(group.remove(['b']))
    })
  })

  describe('culling', () => {
    const group = aGroup({ photoIds: ['a', 'b', 'c'] })
    const culledState = (culledIds: string[]) => ({
      state: aCullState({ photos, culledIds, groups: [group], currentIndex: 0 }),
    })

    it.each([
      ['X', () => press('x')],
      ['the toolbar button', () => fireEvent.click(screen.getByText('Cull (X)'))],
      ["the photo's button", () => fireEvent.click(screen.getAllByText('Cull')[1])],
    ])('culls a photo with %s', (_, actFn) => {
      const session = renderGroup(group)

      press('ArrowRight')
      actFn()

      expect(vi.mocked(session.toggleMark).mock.calls).toEqual([['b', 'culled']])
    })

    it('leaves a culled photo out of the view', () => {
      renderGroup(group, [], culledState(['b']))

      expect(getShownNames()).toEqual(['a.jpg', 'c.jpg'])
    })

    it.each([
      ['Shift+X', () => press('X', true)],
      ['its button', () => fireEvent.click(screen.getByText('Bring back the culled (Shift+X)'))],
    ])("takes the cull off the group's photos alone with %s", (_, actFn) => {
      const session = renderGroup(group, [], culledState(['a', 'c', 'i']))

      actFn()

      expect(vi.mocked(session.toggleMark).mock.calls).toEqual([
        ['a', 'culled'],
        ['c', 'culled'],
      ])
    })

    it('has no photo to cull once all of them are', () => {
      const session = renderGroup(group, [], culledState(['a', 'b', 'c']))

      press('x')
      fireEvent.click(screen.getByText('Cull (X)'))

      expect(getShownNames()).toEqual([])
      expect(session.toggleMark).not.toHaveBeenCalled()
      const buttons = within(screen.getByLabelText('Plan')).getAllByRole<HTMLButtonElement>(
        'button',
      )
      expect(buttons.map(({ disabled }) => disabled)).toEqual([true, true, true, true, true])
    })
  })

  it.each([
    ['Shift+A', () => press('A', true)],
    ['the toolbar button', () => fireEvent.click(screen.getByText('Archive (Shift+A)'))],
    ["the photo's button", () => fireEvent.click(screen.getAllByText('Archive')[1])],
  ])('marks a photo to archive with %s', (_, actFn) => {
    const session = renderGroup(aGroup({ photoIds: ['a', 'b'] }))

    press('ArrowRight')
    actFn()

    expect(vi.mocked(session.toggleMark).mock.calls).toEqual([['b', 'to-archive']])
  })

  it('keeps a photo marked to archive in the view, and says so', () => {
    const group = aGroup({ photoIds: ['a', 'b'] })
    const state = aCullState({ photos, toArchiveIds: ['b'], groups: [group], currentIndex: 0 })

    renderGroup(group, [], { state })

    expect(getShownNames()).toEqual(['a.jpg', 'b.jpg'])
    expect(screen.getAllByText('To archive')).toHaveLength(1)
  })

  it('keeps the focus on its photo when a culled one before it comes back', () => {
    const group = aGroup({ photoIds: ['a', 'b', 'c'] })
    const { api, downloadFullSize } = aPageApi()
    downloadFullSize.mockReturnValue(new Promise(() => {}))
    const view = (culledIds: string[]) => {
      const state = aCullState({ photos, culledIds, groups: [group], currentIndex: 0 })
      const session = aCullSession({ state })
      const comparison = new GroupComparison(session, group, vi.fn())
      return <CompareView {...{ api, session, comparison, onClose }} />
    }
    const { rerender } = render(view(['a']))
    press('ArrowRight')

    rerender(view([]))

    const focused = document.querySelector<HTMLElement>('[aria-current="true"]')
    expect(focused?.dataset.photoId).toBe('c')
  })

  describe('picking', () => {
    it('picks the focused photo with P, and unpicks a photo from its button', () => {
      const session = renderGroup(aGroup({ photoIds: ['a', 'b'] }), ['b'])

      press('p')
      fireEvent.click(screen.getByText('Picked'))
      fireEvent.click(screen.getByAltText('a.jpg'))

      expect(vi.mocked(session.toggleMark).mock.calls).toEqual([
        ['a', 'picked'],
        ['b', 'picked'],
      ])
    })
  })

  it("toggles the focused photo's mark from the menu, and shows it pressed", () => {
    const session = renderGroup(aGroup({ photoIds: ['a', 'b'] }), ['a'])
    const button = screen.getByText('Pick (P)')

    fireEvent.click(button)

    expect(button.getAttribute('aria-pressed')).toBe('true')
    expect(vi.mocked(session.toggleMark).mock.calls).toEqual([['a', 'picked']])
  })

  it('moves a whole row with the up and down arrows, counting the first', () => {
    renderGroup(aGroup({ photoIds: ['a', 'b', 'c'] }))
    const tiles = [...document.querySelectorAll('.tile')]
    tiles.forEach((tile, index) =>
      Object.defineProperty(tile, 'offsetTop', { value: index < 2 ? 0 : 200 }),
    )
    const getFocusedIndex = () =>
      tiles.findIndex((tile) => tile.getAttribute('aria-current') === 'true')

    press('ArrowDown')
    expect(getFocusedIndex()).toBe(2)
    press('ArrowUp')
    expect(getFocusedIndex()).toBe(0)
  })

  it("changes the focused photo's favourite with F and from the menu, and another from its star", () => {
    const session = renderGroup(aGroup({ photoIds: ['a', 'b'] }))

    press('f')
    fireEvent.click(screen.getByText('Favourite (F)'))
    fireEvent.click(screen.getAllByLabelText('Favourite')[1])

    expect(vi.mocked(session.toggleFavourite).mock.calls).toEqual([['a'], ['a'], ['b']])
  })

  it('undoes the last delete from the Undo section', () => {
    const lastMove = new LastMove(['x'], [], [], [])
    const session = renderGroup(aGroup(), [], { lastMove })

    fireEvent.click(screen.getByText('Undo delete (1)'))

    expect(session.undo).toHaveBeenCalledOnce()
  })

  describe('deleting and archiving', () => {
    const group = aGroup({ photoIds: ['a', 'b', 'c', 'd'] })
    const renderMarked = (fields: Partial<CullSession> = {}) => {
      const marks = { pickedIds: ['a'], culledIds: ['b', 'c', 'i'], toArchiveIds: ['h'] }
      const state = aCullState({ photos, ...marks, groups: [group], currentIndex: 0 })
      return renderGroup(group, [], { state, ...fields })
    }

    it.each([
      ['its button', () => fireEvent.click(screen.getByText('Delete the 3 unpicked (Shift+D)'))],
      ['Shift+D', () => press('D', true)],
    ])('deletes the unpicked, the culled included, with %s', (_, actFn) => {
      const session = renderMarked()

      actFn()

      expect(session.trashGroupUnpicked).toHaveBeenCalledOnce()
    })

    it('deletes the culled among its own photos', () => {
      const session = renderMarked()

      fireEvent.click(screen.getByText('Delete the 2 culled'))

      expect(session.trashCulled).toHaveBeenCalledWith(['a', 'b', 'c', 'd'])
    })

    it('archives the marked among its own photos', () => {
      const state = aCullState({ photos, toArchiveIds: ['a', 'h'], groups: [group] })
      const session = renderGroup(group, [], { state })

      fireEvent.click(screen.getByText('Archive the 1 marked'))

      expect(session.archiveMarked).toHaveBeenCalledWith(['a', 'b', 'c', 'd'])
    })

    it('does nothing on Shift+D with no pick, and says why', () => {
      const session = renderGroup(group)

      press('D', true)

      expect(session.trashGroupUnpicked).not.toHaveBeenCalled()
      expect(screen.getByText('Pick a photo to keep first')).toBeTruthy()
    })
  })

  it('lists its shortcuts with ?, Next group among them', () => {
    renderGroup(aGroup())

    press('?', true)

    expect(screen.getByRole('dialog').textContent).toContain('Next group')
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
