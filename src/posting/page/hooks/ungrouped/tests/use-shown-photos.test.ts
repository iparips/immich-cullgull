import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { aPostsView } from '../../../../testUtils/a-posts-view'
import { useShownPhotos } from '../use-shown-photos'

describe('useShownPhotos', () => {
  const taken = (id: string, day: number) =>
    aPhoto({ id, takenAt: new Date(2026, 11, day).toISOString() })
  const publishedAt = '2026-12-20T10:00:00.000Z'
  const view = aPostsView({
    loosePhotos: [taken('a', 1), taken('c', 3)],
    publishedPhotos: [{ photo: taken('b', 2), publishedAt }],
  })
  const renderShown = () => renderHook((current) => useShownPhotos(current), { initialProps: view })

  it('puts the published photos in their place by time once they are shown', () => {
    const { result } = renderShown()
    expect(result.current.photos.map(({ id }) => id)).toEqual(['a', 'c'])
    expect([...result.current.publishedTimes]).toEqual([])

    act(() => result.current.showPublished(true))

    expect(result.current.photos.map(({ id }) => id)).toEqual(['a', 'b', 'c'])
    expect([...result.current.publishedTimes]).toEqual([['b', publishedAt]])
  })

  it('gives the same list while the photos of the view stay the same', () => {
    const { result, rerender } = renderShown()
    act(() => result.current.showPublished(true))
    const { photos, publishedTimes } = result.current

    rerender({ ...view, groups: [] })

    expect(result.current.photos).toBe(photos)
    expect(result.current.publishedTimes).toBe(publishedTimes)
  })
})
