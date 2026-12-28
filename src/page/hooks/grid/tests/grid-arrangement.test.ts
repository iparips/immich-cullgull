import { describe, expect, it } from 'vitest'
import { TIMELINE_ID } from '../../../../wire/models/timeline'
import { GridArrangement } from '../grid-arrangement'

describe('GridArrangement', () => {
  const arrangement = new GridArrangement('picked', 2024, true)

  it.each([
    ['by month for the timeline', TIMELINE_ID, true],
    ['without months for an album', 'album-1', false],
  ])('starts with every photo, %s', (_, albumId, isByMonth) => {
    expect(GridArrangement.start(albumId)).toEqual({ filter: 'all', year: null, isByMonth })
  })

  it('changes the filter alone with setFilter', () => {
    expect(arrangement.setFilter('all')).toEqual({ filter: 'all', year: 2024, isByMonth: true })
  })

  it('changes the year alone with setYear', () => {
    expect(arrangement.setYear(null)).toEqual({ filter: 'picked', year: null, isByMonth: true })
  })

  it('changes the grouping alone with toggleByMonth', () => {
    expect(arrangement.toggleByMonth()).toEqual({ filter: 'picked', year: 2024, isByMonth: false })
  })

  it.each([
    ['all', 'unpicked'],
    ['picked', 'unpicked'],
    ['unpicked', 'all'],
  ] as const)('goes from %s to %s with toggleUnpicked', (filter, expected) => {
    expect(new GridArrangement(filter).toggleUnpicked().filter).toBe(expected)
  })
})
