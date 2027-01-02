import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useAddress } from '../use-address'

const goTo = (hash: string) => window.history.replaceState(null, '', `/${hash}`)

describe('useAddress', () => {
  it.each([
    ['#/groups/12', { page: 'group', postId: 12 }],
    ['#/ungrouped', { page: 'ungrouped' }],
    ['#/history', { page: 'history', postId: null }],
    ['#/history/12', { page: 'history', postId: 12 }],
    ['#/settings', { page: 'settings' }],
    ['#/groups', { page: 'groups' }],
    ['#/inbox', { page: 'inbox' }],
    ['', { page: 'inbox' }],
    ['#/groups/trams', { page: 'inbox' }],
    ['#/outbox', { page: 'inbox' }],
    ['#/queue', { page: 'queue' }],
  ])('reads "%s" as %j', (hash, expected) => {
    goTo(hash)

    expect(renderHook(() => useAddress()).result.current).toEqual(expected)
  })

  it('follows the address when it changes', () => {
    const { result } = renderHook(() => useAddress())

    act(() => {
      goTo('#/groups/12')
      window.dispatchEvent(new Event('hashchange'))
    })

    expect(result.current).toEqual({ page: 'group', postId: 12 })
  })
})
