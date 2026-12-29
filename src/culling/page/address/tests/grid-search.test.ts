import { describe, expect, it } from 'vitest'
import { PhotoFilter } from '../../../rules'
import { TIMELINE_ID } from '../../../../shared/wire/models/timeline'
import { GridArrangement } from '../../hooks/grid/grid-arrangement'
import { GridSearch } from '../grid-search'

describe('GridSearch', () => {
  it.each([
    ['no filter', new PhotoFilter(), ''],
    ['a mark', new PhotoFilter('starred-or-picked'), '?show=starred-or-picked'],
    ['a year', new PhotoFilter('all', 2021), '?year=2021'],
    ['an early year', new PhotoFilter('all', 1), '?year=0001'],
    ['an orientation', new PhotoFilter('all', null, 'portrait'), '?orientation=portrait'],
    [
      'all three',
      new PhotoFilter('unpicked', 2021, 'landscape'),
      '?show=unpicked&year=2021&orientation=landscape',
    ],
  ])('writes %s, and reads it back', (_, filter, search) => {
    const arrangement = new GridArrangement(filter)

    expect(GridSearch.format(arrangement, 'album-1')).toBe(search)
    expect(GridSearch.parse(search, 'album-1')).toEqual(arrangement)
  })

  it.each([
    ['an album by month', 'album-1', true, '?month=on'],
    ['an album not by month', 'album-1', false, ''],
    ['the timeline not by month', TIMELINE_ID, false, '?month=off'],
    ['the timeline by month', TIMELINE_ID, true, ''],
  ])('writes the month of %s only when changed, and reads it back', (_, id, isByMonth, search) => {
    const arrangement = new GridArrangement(new PhotoFilter(), isByMonth)

    expect(GridSearch.format(arrangement, id)).toBe(search)
    expect(GridSearch.parse(search, id)).toEqual(arrangement)
  })

  it.each([
    ['album-1', false],
    [TIMELINE_ID, true],
  ])('groups %s by month as it starts when the month is not on or off', (id, expected) => {
    expect(GridSearch.parse('?month=maybe', id).isByMonth).toBe(expected)
  })
})
