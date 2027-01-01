import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { aCullSession, aCullState } from '../../../testUtils/a-cull-session'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { type AlbumNavigation, usePageAddress } from '../address/use-page-address'
import { GridPlace } from '../../../../shared/photo-grid'
import { useScreen } from '../use-screen'

const [a, b, c] = ['a', 'b', 'c'].map((id) => aPhoto({ id }))

describe('useScreen', () => {
  const aSessionOf = (...photos: (typeof a)[]) => aCullSession({ state: aCullState({ photos }) })

  describe('startSelectedIds', () => {
    const place = new GridPlace(['a', 'b', 'c'], 'a', { index: 0, offset: 0 })

    const leaveGrid = () => {
      window.history.replaceState(null, '', '/album/album-1')
      const hook = renderHook(
        (session) => useScreen(session, usePageAddress() as AlbumNavigation),
        { initialProps: aSessionOf(a, b, c) },
      )
      act(() => hook.result.current.keepGridPlace(place, ['a', 'c']))
      return hook
    }

    it('is what was selected after viewing one photo, and another in its place', () => {
      const { result } = leaveGrid()

      act(() => result.current.navigator.showPhotos(['b']))
      act(() => result.current.navigator.showPhotos(['c']))
      act(() => result.current.navigator.showGrid())

      expect(result.current.startSelectedIds).toEqual(['a', 'c'])
    })

    it('is still that when the last photo viewed was archived', () => {
      const { result, rerender } = leaveGrid()
      act(() => result.current.navigator.showPhotos(['b']))

      rerender(aSessionOf())

      expect(result.current.view.kind).toBe('grid')
      expect(result.current.startSelectedIds).toEqual(['a', 'c'])
    })

    it('is empty after comparing', () => {
      const { result } = leaveGrid()

      act(() => result.current.navigator.showPhotos(['a', 'c']))
      act(() => result.current.navigator.showGrid())

      expect(result.current.startSelectedIds).toEqual([])
    })
  })
})
