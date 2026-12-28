import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { usePhotoSelection } from '../use-photo-selection'

describe('usePhotoSelection', () => {
  const renderSelection = (startIds: string[] = []) =>
    renderHook(() => usePhotoSelection(['a', 'b', 'c', 'd', 'e'], startIds)).result

  it('starts with the photos given, without those no longer listed', () => {
    const selection = renderSelection(['b', 'gone', 'd'])

    expect(selection.current.selectedIds).toEqual(new Set(['b', 'd']))
  })

  it.each([
    ['forwards', 'b', 'd'],
    ['backwards', 'd', 'b'],
  ])('selects the whole range %s', (_, from, to) => {
    const selection = renderSelection()

    act(() => selection.current.toggle(from))
    act(() => selection.current.selectTo(to))

    expect([...selection.current.selectedIds].sort()).toEqual(['b', 'c', 'd'])
  })

  it('keeps photos selected before the range', () => {
    const selection = renderSelection()

    act(() => selection.current.toggle('a'))
    act(() => selection.current.toggle('d'))
    act(() => selection.current.selectTo('e'))

    expect(selection.current.selectedIds).toEqual(new Set(['a', 'd', 'e']))
  })

  it('selects one photo when none was clicked since the selection was cleared', () => {
    const selection = renderSelection()

    act(() => selection.current.toggle('a'))
    act(() => selection.current.clear())
    act(() => selection.current.selectTo('d'))

    expect(selection.current.selectedIds).toEqual(new Set(['d']))
  })
})
