import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PhotoGroup } from '../../../../culling'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aGroup } from '../../../../testUtils/a-group'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../testUtils/a-photo'
import { stubResizeObserver } from '../../../../testUtils/fake-layout'
import type { CullSession } from '../../../session/cull-session'
import { GroupComparison } from '../../../hooks/side-by-side/group-comparison'
import { CompareView } from '../compare-view'

const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']
const photos = ids.map((id) => aPhoto({ id, fileName: `${id}.jpg` }))
const press = (key: string, shiftKey = false) => fireEvent.keyDown(document.body, { key, shiftKey })
const getShownNames = () => screen.queryAllByRole('img').map((image) => image.getAttribute('alt'))
const getFinishButton = () => screen.getByTitle<HTMLButtonElement>('Shift+D')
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
    const comparison = new GroupComparison(session, group)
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
      ['C', () => press('c')],
      ['the toolbar button', () => fireEvent.click(screen.getByText('Cull (C)'))],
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
      ['Shift+C', () => press('C', true)],
      ['its button', () => fireEvent.click(screen.getByText('Bring back the culled (Shift+C)'))],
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

      press('c')
      fireEvent.click(screen.getByText('Cull (C)'))

      expect(getShownNames()).toEqual([])
      expect(session.toggleMark).not.toHaveBeenCalled()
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
      const comparison = new GroupComparison(session, group)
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

  describe('finishing the group', () => {
    const nine = aGroup({ photoIds: ids })

    it('counts the unpicked photos and how many of them are culled', () => {
      const culledIds = ['g', 'h', 'i']
      const state = aCullState({
        photos,
        pickedIds: ['a'],
        culledIds,
        groups: [nine],
        currentIndex: 0,
      })
      const session = renderGroup(nine, [], { state })

      expect(getFinishButton().textContent).toBe('Delete the rest (8, 3 culled)')
      fireEvent.click(getFinishButton())
      expect(session.finishGroup).toHaveBeenCalledOnce()
    })

    it.each([
      ['the button', () => fireEvent.click(screen.getByText('Delete the 1 culled'))],
      ['Shift+D', () => press('D', true)],
    ])('needs no pick to delete a culled photo with %s', (_, actFn) => {
      const state = aCullState({ photos, culledIds: ['a'], groups: [nine], currentIndex: 0 })
      const session = renderGroup(nine, [], { state })

      actFn()

      expect(session.finishGroup).toHaveBeenCalledOnce()
    })

    it("archives with Immich's trash off, from a button that does not look like a delete", () => {
      const state = aCullState({ photos, toArchiveIds: ['a'], groups: [nine], currentIndex: 0 })
      const session = renderGroup(nine, [], { state, isTrashOn: false })
      const button = screen.getByText('Archive the 1 marked')

      fireEvent.click(button)

      expect(session.finishGroup).toHaveBeenCalledOnce()
      expect(button.className).toBe('')
    })

    it.each<[string, string[], Partial<CullSession>]>([
      ['Pick, cull or archive a photo first', [], {}],
      ['Nothing to delete or archive', ids, {}],
      ['Saving marks', ['a'], { hasUnsavedMarks: true }],
      ['Checking other albums', ['a'], { otherAlbumNames: null }],
      ["Immich's trash is off", ['a'], { isTrashOn: false }],
      ['Moving photos', ['a'], { isMoving: true }],
    ])('is disabled, even from Shift+D, saying "%s"', (reason, pickedIds, fields) => {
      const session = renderGroup(nine, pickedIds, fields)

      press('D', true)

      expect(session.finishGroup).not.toHaveBeenCalled()
      expect(getFinishButton().disabled).toBe(true)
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
