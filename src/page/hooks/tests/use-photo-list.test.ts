import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { usePhotoList } from '../use-photo-list'

describe('usePhotoList', () => {
  const photoIds = ['a', 'b', 'c']
  const renderList = (initialId: string | null, startId: string | null) =>
    renderHook((ports) => usePhotoList(photoIds, ports), { initialProps: { initialId, startId } })

  afterEach(cleanup)

  it('starts at the initialId, though there is a startId', () => {
    const { result } = renderList('b', 'c')

    expect(result.current.focusedId).toBe('b')
  })

  it('moves the focus to a startId that changes later', () => {
    const { result, rerender } = renderList('b', 'a')

    rerender({ initialId: 'b', startId: 'c' })

    expect(result.current.focusedId).toBe('c')
  })

  it('leaves the focus alone when the startId changes to null', () => {
    const { result, rerender } = renderList('b', 'c')

    rerender({ initialId: 'b', startId: null })

    expect(result.current.focusedId).toBe('b')
  })

  describe('with a findInNextRowFn', () => {
    const findInNextRowFn = vi.fn((_list: HTMLElement, index: number, direction: number) =>
      direction === 1 ? 2 : index,
    )
    const renderWithRows = (listedIds: readonly string[]) => {
      const { result } = renderHook(() =>
        usePhotoList(listedIds, { initialId: null, startId: null, findInNextRowFn }),
      )
      result.current.listRef.current = document.createElement('ul')
      const press = (key: string) => act(() => result.current.arrowShortcuts[0].actions[key]())
      return { result, press }
    }

    it('moves the focus to the photo it finds on the up and down arrows', () => {
      const { result, press } = renderWithRows(photoIds)

      press('ArrowDown')
      press('ArrowUp')

      expect(findInNextRowFn.mock.calls.map(([, ...found]) => found)).toEqual([
        [0, 1],
        [2, -1],
      ])
      expect(result.current.focusedId).toBe('c')
    })

    it('does not call it when no photos are listed', () => {
      findInNextRowFn.mockClear()

      renderWithRows([]).press('ArrowDown')

      expect(findInNextRowFn).not.toHaveBeenCalled()
    })
  })
})
