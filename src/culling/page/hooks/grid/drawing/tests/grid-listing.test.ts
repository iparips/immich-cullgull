import { describe, expect, it } from 'vitest'
import { aPhoto } from '../../../../../../shared/testUtils/a-photo'
import { GridListing } from '../grid-listing'

describe('GridListing', () => {
  const build = (days: string[], isByMonth = true) =>
    GridListing.build(
      days.map((day) => aPhoto({ id: day, takenAt: `${day}T10:00:00.000Z` })),
      isByMonth,
    )
  const getMonths = ({ months }: GridListing) => months.map(({ start, label }) => [start, label])

  it("has a month at each one's first photo", () => {
    const listing = build(['2024-03-14', '2024-03-15', '2024-04-15'])

    expect(getMonths(listing)).toEqual([
      [0, 'March 2024'],
      [2, 'April 2024'],
    ])
    expect(listing.monthStarts).toEqual([0, 2])
  })

  it('keeps the order of the photos, with the newest first', () => {
    expect(getMonths(build(['2024-04-15', '2024-03-15']))).toEqual([
      [0, 'April 2024'],
      [1, 'March 2024'],
    ])
  })

  it('has a month for each year when two years have the same month side by side', () => {
    expect(getMonths(build(['2023-03-15', '2024-03-15']))).toEqual([
      [0, 'March 2023'],
      [1, 'March 2024'],
    ])
  })

  it('has the photos and no months when not asked for them', () => {
    const listing = build(['2024-03-15', '2024-04-15'], false)

    expect(listing.photoIds).toEqual(['2024-03-15', '2024-04-15'])
    expect(listing.months).toEqual([])
  })
})
