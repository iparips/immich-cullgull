import { cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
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
})
