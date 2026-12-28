import { describe, expect, it } from 'vitest'
import { aPhoto } from '../../testUtils/a-photo'
import { PhotoFilter } from '../photo-filter'
import { PhotoMarks } from '../photo-marks'

describe('PhotoFilter', () => {
  const marks = PhotoMarks.build({ pickedIds: ['picked'], culledIds: ['culled'] })
  const photos = ['plain', 'picked', 'culled'].map((id) => aPhoto({ id }))
  const getPassing = (filter: PhotoFilter, all = photos) =>
    all.filter((photo) => filter.passes(photo, marks)).map(({ id }) => id)

  it.each([
    ['all', ['plain', 'picked', 'culled']],
    ['unpicked', ['plain', 'culled']],
    ['culled', ['culled']],
    ['picked', ['picked']],
  ] as const)('passes the photos of the mark %s', (mark, expected) => {
    expect(getPassing(new PhotoFilter(mark))).toEqual(expected)
  })

  it('passes only the photos of the year chosen', () => {
    const years = ['2019', '2021'].map((id) => aPhoto({ id, takenAt: `${id}-06-01T10:00:00.000Z` }))

    expect(getPassing(new PhotoFilter('all', 2019), years)).toEqual(['2019'])
  })

  it('changes one part alone with each setter', () => {
    const filter = new PhotoFilter('picked', 2024)

    expect(filter.setMark('culled')).toEqual({ mark: 'culled', year: 2024 })
    expect(filter.setYear(null)).toEqual({ mark: 'picked', year: null })
  })

  it.each([
    ['nothing', new PhotoFilter(), true],
    ['a mark', new PhotoFilter('picked'), false],
    ['a year', new PhotoFilter('all', 2024), false],
  ])('says whether every photo passes with %s chosen', (_, filter, expected) => {
    expect(filter.passesAll()).toBe(expected)
  })
})
