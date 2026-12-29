import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { aGroup } from '../../../../testUtils/a-group'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import type { AddressedView } from '../../../address/view-finder'
import { useLastView } from '../use-last-view'

const grid: AddressedView = { kind: 'grid' }
const group = aGroup({ photoIds: ['a', 'b'] })

describe('useLastView', () => {
  const showInTurn = (...views: [AddressedView, number][]) => {
    const hook = renderHook(([view, step]) => useLastView(view, step), { initialProps: views[0] })
    views.slice(1).forEach((props) => hook.rerender(props))
    return hook.result.current
  }

  it('has nothing when only the grid has shown', () => {
    expect(showInTurn([grid, 0])).toEqual({
      viewedId: null,
      comparedIds: [],
      keepsSelection: false,
    })
  })

  it.each<[string, AddressedView, ReturnType<typeof useLastView>]>([
    [
      'the photo viewed',
      { kind: 'photo', photo: aPhoto({ id: 'a' }) },
      { viewedId: 'a', comparedIds: [], keepsSelection: true },
    ],
    [
      'the photos of a group',
      { kind: 'group', group },
      { viewedId: null, comparedIds: ['a', 'b'], keepsSelection: false },
    ],
    [
      'the photos compared',
      { kind: 'compare', photoIds: ['b', 'c'] },
      { viewedId: null, comparedIds: ['b', 'c'], keepsSelection: false },
    ],
    [
      'the screenshots sent',
      { kind: 'weekly-picks', screenshots: [aPhoto({ id: 'a' })] },
      { viewedId: null, comparedIds: ['a'], keepsSelection: true },
    ],
  ])('has %s once the grid shows again', (_, view, expected) => {
    expect(showInTurn([view, 1], [grid, 2])).toEqual(expected)
  })

  it('has every photo a group opened with, though one was taken out since', () => {
    const fewer: AddressedView = { kind: 'group', group: group.remove(['a']) }

    const last = showInTurn([{ kind: 'group', group }, 1], [fewer, 1], [grid, 2])

    expect(last.comparedIds).toEqual(['a', 'b'])
  })
})
