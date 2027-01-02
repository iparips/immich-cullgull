import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TagPattern } from '../../../../rules'
import { useGroupName } from '../use-group-name'

describe('useGroupName', () => {
  const pattern = new TagPattern()
  const inMarch = new Date(2026, 2, 31).toISOString()
  const taken = ['cullgull/2026-03/trams']
  const render = () => renderHook(() => useGroupName(pattern, inMarch, taken)).result

  it('has the slug follow the title', () => {
    const name = render()

    act(() => name.current.typeTitle('Night market'))

    expect(name.current).toMatchObject({
      title: 'Night market',
      slug: '2026-03/night-market',
      tagName: 'cullgull/2026-03/night-market',
    })
  })

  it('keeps the slug typed when the title changes', () => {
    const name = render()

    act(() => name.current.typeSlug('2026-12/market'))
    act(() => name.current.typeTitle('Night market'))

    expect(name.current.slug).toBe('2026-12/market')
  })

  it('has an emptied slug follow the title again once the title changes', () => {
    const name = render()
    act(() => name.current.typeSlug('2026-12/market'))

    act(() => name.current.typeSlug(''))
    act(() => name.current.typeTitle('Night market'))

    expect(name.current.slug).toBe('2026-03/night-market')
  })

  it('numbers the slug of a title that is taken', () => {
    const name = render()

    act(() => name.current.typeTitle('Trams'))

    expect(name.current.slug).toBe('2026-03/trams-2')
  })

  it('keeps a taken slug that the user typed', () => {
    const name = render()

    act(() => name.current.typeSlug('2026-03/trams'))

    expect(name.current.slug).toBe('2026-03/trams')
  })

  it('leaves the spaces around the slug out of the tag', () => {
    const name = render()

    act(() => name.current.typeSlug(' 2026-12/market '))

    expect(name.current.tagName).toBe('cullgull/2026-12/market')
  })

  it('has no tag when the slug does not fit', () => {
    const name = render()

    act(() => name.current.typeSlug('market'))

    expect(name.current.tagName).toBeNull()
  })
})
