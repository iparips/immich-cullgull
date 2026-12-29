import { describe, expect, it } from 'vitest'
import { aCullState } from '../../../testUtils/a-cull-session'
import { aGroup } from '../../../testUtils/a-group'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { AlbumAddress } from '../album-address'
import { ViewFinder } from '../view-finder'

describe('ViewFinder', () => {
  const grid = AlbumAddress.build('album-1')
  const [a, b] = ['a', 'b'].map((id) => aPhoto({ id }))
  const group = aGroup({ photoIds: ['a', 'b'] })
  const state = aCullState({ photos: [a, b], groups: [group] })
  const empty = aCullState({ photos: [] })

  it('finds the grid, though the album is empty', () => {
    expect(ViewFinder.find(grid, empty, null)).toEqual({ kind: 'grid' })
  })

  it.each([
    ['a photo', grid.moveToPhoto('b'), { kind: 'photo', photo: b }],
    ['a group', grid.moveToGroup(group.id), { kind: 'group', group }],
    ['a comparison', grid.moveToComparison(['b', 'a']), { kind: 'compare', photoIds: ['b', 'a'] }],
    [
      'a comparison less a photo gone',
      grid.moveToComparison(['gone', 'a']),
      { kind: 'compare', photoIds: ['a'] },
    ],
  ])('finds %s', (_, address, expected) => {
    expect(ViewFinder.find(address, state, null)).toEqual(expected)
  })

  it('finds the weekly picks, though their screenshots have left the album', () => {
    expect(ViewFinder.find(grid.moveToWeeklyPicks(), empty, [a])).toEqual({
      kind: 'weekly-picks',
      screenshots: [a],
    })
  })

  it.each([
    ['a photo', grid.moveToPhoto('a'), 'That photo is no longer in this album.'],
    [
      'a group',
      grid.moveToGroup('a-b'),
      'That group is no longer here. It was finished or deleted.',
    ],
    ['a comparison', grid.moveToComparison(['a']), 'Those photos are no longer in this album.'],
    [
      'weekly picks',
      grid.moveToWeeklyPicks(),
      'That list of weekly picks was not kept, so the album shows instead.',
    ],
  ])('gives the reason when nothing is left of %s', (_, address, reason) => {
    expect(ViewFinder.find(address, empty, null)).toEqual({ kind: 'missing', reason })
  })
})
