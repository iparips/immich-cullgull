import { describe, expect, it } from 'vitest'
import { aPhoto } from '../../testUtils/a-photo'
import { PhotoFilter } from '../photo-filter'
import { PhotoMarks } from '../photo-marks'

describe('PhotoFilter', () => {
  const marks = PhotoMarks.build({ pickedIds: ['picked', 'starred-picked'], culledIds: ['culled'] })
  const photos = [
    ...['plain', 'picked', 'culled'].map((id) => aPhoto({ id })),
    aPhoto({ id: 'starred-picked', isFavourite: true }),
    aPhoto({ id: 'starred-unpicked', isFavourite: true }),
  ]
  const getPassing = (filter: PhotoFilter, all = photos) =>
    all.filter((photo) => filter.passes(photo, marks)).map(({ id }) => id)

  it.each([
    ['all', ['plain', 'picked', 'culled', 'starred-picked', 'starred-unpicked']],
    ['unpicked', ['plain', 'culled', 'starred-unpicked']],
    ['culled', ['culled']],
    ['picked', ['picked', 'starred-picked']],
    ['starred', ['starred-picked', 'starred-unpicked']],
    ['starred-or-picked', ['picked', 'starred-picked', 'starred-unpicked']],
  ] as const)('passes the photos of the mark %s', (mark, expected) => {
    expect(getPassing(new PhotoFilter(mark))).toEqual(expected)
  })

  it('passes only the photos of the year chosen', () => {
    const years = ['2019', '2021'].map((id) => aPhoto({ id, takenAt: `${id}-06-01T10:00:00.000Z` }))

    expect(getPassing(new PhotoFilter('all', 2019), years)).toEqual(['2019'])
  })

  it.each([
    ['landscape', ['wide']],
    ['portrait', ['tall']],
    [null, ['wide', 'tall', 'square']],
  ] as const)('passes the photos of the orientation %s', (orientation, expected) => {
    const shapes = [
      aPhoto({ id: 'wide', width: 4000, height: 3000 }),
      aPhoto({ id: 'tall', width: 3000, height: 4000 }),
      aPhoto({ id: 'square', width: 3000, height: 3000 }),
    ]

    expect(getPassing(new PhotoFilter('all', null, orientation), shapes)).toEqual(expected)
  })

  it('changes one part alone with each setter', () => {
    const filter = new PhotoFilter('picked', 2024, 'portrait')
    const orientation = 'portrait'

    expect(filter.setMark('culled')).toEqual({ mark: 'culled', year: 2024, orientation })
    expect(filter.setYear(null)).toEqual({ mark: 'picked', year: null, orientation })
    expect(filter.setOrientation(null)).toEqual({ mark: 'picked', year: 2024, orientation: null })
  })

  it.each([
    ['nothing', new PhotoFilter(), true],
    ['a mark', new PhotoFilter('picked'), false],
    ['a year', new PhotoFilter('all', 2024), false],
    ['an orientation', new PhotoFilter('all', null, 'portrait'), false],
  ])('says whether every photo passes with %s chosen', (_, filter, expected) => {
    expect(filter.passesAll()).toBe(expected)
  })
})
