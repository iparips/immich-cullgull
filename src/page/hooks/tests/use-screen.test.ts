import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { aCullSession, aCullState } from '../../../testUtils/a-cull-session'
import { aPhoto } from '../../../testUtils/a-photo'
import { GridPlace } from '../grid/drawing/grid-place'
import { useScreen } from '../use-screen'

const [a, b, c] = ['a', 'b', 'c'].map((id) => aPhoto({ id }))

describe('useScreen', () => {
  const aSessionOf = (...photos: (typeof a)[]) => aCullSession({ state: aCullState({ photos }) })

  const openWeeklyPicks = (photoIds: string[]) => {
    const hook = renderHook((session) => useScreen(session), { initialProps: aSessionOf(a, b, c) })
    act(() => hook.result.current.showWeeklyPicks(photoIds))
    return hook
  }

  describe('showWeeklyPicks', () => {
    it("shows the screen with those photos, in the album's order", () => {
      const { result } = openWeeklyPicks(['c', 'a'])

      expect(result.current.screen).toBe('weekly-picks')
      expect(result.current.screenshots).toEqual([a, c])
    })

    it('keeps a photo that has left the album since', () => {
      const { result, rerender } = openWeeklyPicks(['a', 'b'])

      rerender(aSessionOf(c))

      expect(result.current.screen).toBe('weekly-picks')
      expect(result.current.screenshots).toEqual([a, b])
    })
  })

  describe('closeWeeklyPicks', () => {
    it('shows the grid at its last place, and still holds the photos', () => {
      const { result } = openWeeklyPicks(['b'])
      const place = new GridPlace(['a', 'b', 'c'], 'a', { index: 0, offset: 0 })
      act(() => result.current.keepGridPlace(place, ['b']))

      act(() => result.current.closeWeeklyPicks())

      expect(result.current.screen).toBe('grid')
      expect(result.current.returnPlace).toEqual(place.setCompared(['b']))
      expect(result.current.screenshots).toEqual([b])
      expect(result.current.startSelectedIds).toEqual(['b'])
    })

    it('changes nothing when another view shows', () => {
      const { result } = openWeeklyPicks(['b'])
      act(() => result.current.showPhotos(['a']))

      act(() => result.current.closeWeeklyPicks())

      expect(result.current.screen).toBe('photo')
    })
  })

  it.each([
    ['showPhotos', (screen: ReturnType<typeof useScreen>) => screen.showPhotos(['a'])],
    ['showGroup', (screen: ReturnType<typeof useScreen>) => screen.showGroup('group-1')],
  ])('drops the photos held on %s', (_, showFn) => {
    const { result } = openWeeklyPicks(['b'])

    act(() => showFn(result.current))

    expect(result.current.screenshots).toEqual([])
  })

  describe('startSelectedIds', () => {
    const place = new GridPlace(['a', 'b', 'c'], 'a', { index: 0, offset: 0 })

    const leaveGrid = () => {
      const { result } = renderHook(() => useScreen(aSessionOf(a, b, c)))
      act(() => result.current.keepGridPlace(place, ['a', 'c']))
      return result
    }

    it('is what was selected after viewing one photo, and another in its place', () => {
      const result = leaveGrid()

      act(() => result.current.showPhotos(['b']))
      act(() => result.current.showPhotos(['c']))
      act(() => result.current.showGrid())

      expect(result.current.startSelectedIds).toEqual(['a', 'c'])
    })

    it('is still that when the last photo viewed was archived', () => {
      const result = leaveGrid()
      act(() => result.current.showPhotos(['b']))

      act(() => result.current.replaceViewed('b', null))

      expect(result.current.startSelectedIds).toEqual(['a', 'c'])
    })

    it('is empty after comparing', () => {
      const result = leaveGrid()

      act(() => result.current.showPhotos(['a', 'c']))
      act(() => result.current.showGrid())

      expect(result.current.startSelectedIds).toEqual([])
    })
  })
})
