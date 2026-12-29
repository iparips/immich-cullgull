import { describe, expect, it } from 'vitest'
import { PhotoFilter } from '../../../../rules'
import { TIMELINE_ID } from '../../../../../shared/wire/models/timeline'
import { GridArrangement } from '../grid-arrangement'

describe('GridArrangement', () => {
  const picked = new PhotoFilter('picked')
  const arrangement = new GridArrangement(picked, true)

  it.each([
    ['by month for the timeline', TIMELINE_ID, true],
    ['without months for an album', 'album-1', false],
  ])('starts with every photo, %s', (_, albumId, isByMonth) => {
    expect(GridArrangement.start(albumId)).toEqual({ filter: new PhotoFilter(), isByMonth })
  })

  it('changes the filter alone with setFilter', () => {
    const culled = new PhotoFilter('culled')

    expect(arrangement.setFilter(culled)).toEqual({ filter: culled, isByMonth: true })
  })

  it('changes the grouping alone with toggleByMonth', () => {
    expect(arrangement.toggleByMonth()).toEqual({ filter: picked, isByMonth: false })
  })
})
