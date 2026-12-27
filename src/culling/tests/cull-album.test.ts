import { describe, expect, it } from 'vitest'
import { aPhoto } from '../../testUtils/a-photo'
import { CullAlbum, type MarkFilter } from '../cull-album'
import { PhotoMarks } from '../photo-marks'

describe('CullAlbum', () => {
  const plain = aPhoto({ id: 'plain' })
  const picked = aPhoto({ id: 'picked' })
  const lookedAt = aPhoto({ id: 'looked-at' })
  const video = aPhoto({ id: 'video', isVideo: true })
  const culled = aPhoto({ id: 'culled' })
  const toArchive = aPhoto({ id: 'marked' })
  const photos = [plain, picked, lookedAt, video, culled, toArchive]
  const album = new CullAlbum(
    photos,
    PhotoMarks.build({ pickedIds: ['picked'], culledIds: ['culled'], toArchiveIds: ['marked'] }),
    new Set(['looked-at']),
  )

  it('leaves videos, marked and looked-at photos out of getPhotosToGroup', () => {
    expect(album.getPhotosToGroup()).toEqual([plain])
  })

  it('offers a picked favourite in getPhotosToGroup until it is looked at', () => {
    const favourite = aPhoto({ id: 'favourite', isFavourite: true })
    const unseen = new CullAlbum(
      [favourite],
      PhotoMarks.build({ pickedIds: ['favourite'] }),
      new Set(),
    )

    expect(unseen.getPhotosToGroup()).toEqual([favourite])
    expect(unseen.markLookedAt(['favourite']).getPhotosToGroup()).toEqual([])
  })

  describe('getListedPhotos', () => {
    const getIds = (filter: MarkFilter, shownId: string | null) =>
      album.getListedPhotos(filter, shownId).map(({ id }) => id)

    it.each([
      ['all', photos.map(({ id }) => id)],
      ['unpicked', ['plain', 'looked-at', 'video', 'culled']],
      ['picked', ['picked']],
      ['culled', ['culled']],
    ] as const)('lists the photos of the filter %s', (filter, expected) => {
      expect(getIds(filter, null)).toEqual(expected)
    })

    it('lists the photo shown among the others, though it fails the filter', () => {
      expect(getIds('unpicked', 'picked')).toEqual([
        'plain',
        'picked',
        'looked-at',
        'video',
        'culled',
      ])
    })

    it('gives the same array for all after a mark, so that the grid is not listed again', () => {
      const marked = album.setMark('plain', 'culled')

      expect(marked.getListedPhotos('all', null)).toBe(album.getListedPhotos('all', null))
    })
  })

  describe('when the photos are of two years', () => {
    const early = aPhoto({ id: 'early', takenAt: '2019-06-01T10:00:00.000Z' })
    const late = aPhoto({ id: 'late', takenAt: '2021-06-01T10:00:00.000Z' })
    const twoYears = new CullAlbum([early, late], PhotoMarks.build(), new Set())

    it('keeps to the year given, for listing and for grouping', () => {
      expect(twoYears.getListedPhotos('unpicked', null, 2019)).toEqual([early])
      expect(twoYears.getPhotosToGroup(2021)).toEqual([late])
    })

    it('counts the photos of each year, the latest first', () => {
      expect([...twoYears.getYearCounts()]).toEqual([
        [2021, 1],
        [2019, 1],
      ])
    })

    it('keeps its order through every change to it', () => {
      const newestFirst = twoYears.sortPhotos('newest')

      expect(newestFirst.photos).toEqual([late, early])
      expect(newestFirst.setMark('late', 'picked').order).toBe('newest')
      expect(newestFirst.markLookedAt(['late']).order).toBe('newest')
      expect(newestFirst.remove(['late']).order).toBe('newest')
      expect(newestFirst.sortPhotos('oldest').photos).toEqual([early, late])
    })
  })

  it.each([
    [
      'plain',
      'picked',
      { pickedIds: ['picked', 'plain'], culledIds: ['culled'], toArchiveIds: ['marked'] },
    ],
    ['picked', 'none', { pickedIds: [], culledIds: ['culled'], toArchiveIds: ['marked'] }],
    [
      'picked',
      'culled',
      { pickedIds: [], culledIds: ['culled', 'picked'], toArchiveIds: ['marked'] },
    ],
    [
      'culled',
      'to-archive',
      { pickedIds: ['picked'], culledIds: [], toArchiveIds: ['marked', 'culled'] },
    ],
    [
      'marked',
      'picked',
      { pickedIds: ['picked', 'marked'], culledIds: ['culled'], toArchiveIds: [] },
    ],
  ] as const)('gives a photo one mark at most when setMark makes %s %s', (id, mark, expected) => {
    expect(album.setMark(id, mark).marks).toEqual(PhotoMarks.build(expected))
  })

  it.each([
    ['plain', 'culled', 'culled'],
    ['picked', 'culled', 'culled'],
    ['picked', 'picked', 'none'],
    ['culled', 'culled', 'none'],
    ['marked', 'to-archive', 'none'],
    ['marked', 'culled', 'culled'],
  ] as const)('toggles %s with %s to %s in getToggledMark', (id, mark, expected) => {
    expect(album.getToggledMark(id, mark)).toBe(expected)
  })

  it.each(['culled', 'to-archive'] as const)(
    'makes a favourite picked again when it is no longer %s',
    (mark) => {
      const favourite = aPhoto({ id: 'favourite', isFavourite: true })
      const marks = PhotoMarks.build().setMark('favourite', mark)
      const album = new CullAlbum([favourite], marks, new Set())

      expect(album.getToggledMark('favourite', mark)).toBe('picked')
    },
  )

  it('keeps the earlier looked-at photos and adds these on markLookedAt', () => {
    expect(album.markLookedAt(['plain']).lookedAtIds).toEqual(new Set(['looked-at', 'plain']))
  })

  it('drops the photos and any marks on them on remove', () => {
    expect(album.remove(['picked', 'video', 'culled', 'marked'])).toEqual(
      new CullAlbum([plain, lookedAt], PhotoMarks.build(), new Set(['looked-at'])),
    )
  })

  it('changes one photo alone in setFavourite, and leaves the marks', () => {
    const changed = album.setFavourite('culled', true)

    expect(photos.filter(({ id }) => changed.isFavourite(id))).toEqual([culled])
    expect(changed.photos.filter((_, index) => index !== 4)).toEqual(
      photos.filter((_, index) => index !== 4),
    )
    expect(changed.marks).toBe(album.marks)
  })
})
