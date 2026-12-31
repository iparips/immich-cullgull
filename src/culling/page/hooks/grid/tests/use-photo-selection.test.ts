import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ReplacedPhotos } from '../../../session/crops/replaced-photos'
import { usePhotoSelection } from '../use-photo-selection'

describe('usePhotoSelection', () => {
  const session = { replacedPhotos: new ReplacedPhotos() }
  const renderSelection = (startIds: string[] = []) =>
    renderHook(() =>
      usePhotoSelection(['a', 'b', 'c', 'd', 'e'], { startSelectedIds: startIds, session }),
    ).result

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

  it.each([
    ['forwards', 'b', 'd'],
    ['backwards', 'd', 'b'],
  ])('selects the range %s when Shift was held for its first photo too', (_, from, to) => {
    const selection = renderSelection()

    act(() => selection.current.selectTo(from))
    act(() => selection.current.selectTo(to))

    expect(selection.current.selectedIds).toEqual(new Set(['b', 'c', 'd']))
  })

  it('selects from the nearest selected photo when the grid opens with some selected', () => {
    const selection = renderSelection(['a', 'e'])

    act(() => selection.current.selectTo('d'))

    expect(selection.current.selectedIds).toEqual(new Set(['a', 'd', 'e']))
  })

  it('selects from the nearest selected photo when the last one clicked is no longer listed', () => {
    const { result, rerender } = renderHook(
      ({ ids }) => usePhotoSelection(ids, { startSelectedIds: ['a'], session }),
      {
        initialProps: { ids: ['a', 'b', 'c', 'd'] },
      },
    )

    act(() => result.current.toggle('d'))
    rerender({ ids: ['a', 'b', 'c'] })
    act(() => result.current.selectTo('c'))

    expect(result.current.selectedIds).toEqual(new Set(['a', 'b', 'c']))
  })

  describe('moveRangeEnd', () => {
    it('starts a range at the photo moved from when no range ended there', () => {
      const selection = renderSelection()

      act(() => selection.current.toggle('a'))
      act(() => selection.current.moveRangeEnd('c', 'd'))

      expect(selection.current.selectedIds).toEqual(new Set(['a', 'c', 'd']))
    })

    it('shrinks the last range when its end moves back', () => {
      const selection = renderSelection()

      act(() => selection.current.toggle('a'))
      act(() => selection.current.selectTo('d'))
      act(() => selection.current.moveRangeEnd('d', 'b'))

      expect(selection.current.selectedIds).toEqual(new Set(['a', 'b']))
    })

    it('turns the range around when its end moves past its start', () => {
      const selection = renderSelection()

      act(() => selection.current.toggle('c'))
      act(() => selection.current.moveRangeEnd('c', 'd'))
      act(() => selection.current.moveRangeEnd('d', 'a'))

      expect(selection.current.selectedIds).toEqual(new Set(['a', 'b', 'c']))
    })

    it('starts afresh when the start of the last range is no longer listed', () => {
      const { result, rerender } = renderHook(
        ({ ids }) => usePhotoSelection(ids, { startSelectedIds: [], session }),
        { initialProps: { ids: ['a', 'b', 'c', 'd'] } },
      )

      act(() => result.current.toggle('a'))
      act(() => result.current.selectTo('c'))
      rerender({ ids: ['b', 'c', 'd'] })
      act(() => result.current.moveRangeEnd('c', 'd'))

      expect(result.current.selectedIds).toEqual(new Set(['b', 'c', 'd']))
    })
  })
})
