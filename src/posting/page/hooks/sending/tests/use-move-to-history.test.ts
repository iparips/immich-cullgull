import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { aPostsView, aPublishedPostView } from '../../../../testUtils/a-posts-view'
import { useMoveToHistory } from '../use-move-to-history'

describe('useMoveToHistory', () => {
  const view = aPostsView({ history: [aPublishedPostView({ postId: 12 })] })

  beforeEach(() => window.history.replaceState(null, '', '/#/groups'))

  it('leads from a group that is in the history to its post there', () => {
    renderHook(() => useMoveToHistory({ page: 'group', postId: 12 }, view))

    expect(window.location.hash).toBe('#/history/12')
  })

  it('leaves the address of a group that is not in the history', () => {
    renderHook(() => useMoveToHistory({ page: 'group', postId: 13 }, view))

    expect(window.location.hash).toBe('#/groups')
  })
})
