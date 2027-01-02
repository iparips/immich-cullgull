import { renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { aGroupView, aPhotoView } from '../../../../testUtils/a-posts-view'
import type { DeliveryView } from '../../../../wire/models/delivery-view'
import type { Posts } from '../../use-posts'
import { useOpenedGroup } from '../use-opened-group'

describe('useOpenedGroup', () => {
  const aGroupOf = (ids: string[], delivery: DeliveryView | null = null) =>
    aGroupView({ photos: ids.map((assetId) => aPhotoView({ assetId })), delivery })
  const renderOpened = (group = aGroupOf(['a', 'b'])) => {
    const openGroup = vi.fn()
    const { rerender } = renderHook(
      (shown) => useOpenedGroup({ openGroup } as Partial<Posts> as Posts, shown),
      { initialProps: group },
    )
    return { openGroup, rerender }
  }

  it('tells the server once, though the same group comes back in a new view', () => {
    const { openGroup, rerender } = renderOpened()

    rerender(aGroupOf(['a', 'b']))

    expect(openGroup.mock.calls).toEqual([[12]])
  })

  it.each([[['a', 'b', 'c']], [['b', 'a']]])('tells it again once the photos are %j', (ids) => {
    const { openGroup, rerender } = renderOpened()

    rerender(aGroupOf(ids))

    expect(openGroup.mock.calls).toEqual([[12], [12]])
  })

  describe('when the group is locked', () => {
    const delivery = {
      state: 'unknown',
      reason: null,
      fault: null,
      checkAfter: null,
      progress: null,
    } as const

    it('tells nothing', () => {
      const { openGroup } = renderOpened(aGroupOf(['a'], delivery))

      expect(openGroup).not.toHaveBeenCalled()
    })

    it('tells the server once the lock goes', () => {
      const { openGroup, rerender } = renderOpened(aGroupOf(['a'], delivery))

      rerender(aGroupOf(['a'], { ...delivery, state: 'failed' }))

      expect(openGroup.mock.calls).toEqual([[12]])
    })
  })
})
