import { describe, expect, it } from 'vitest'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { CullAlbum } from '../cull-album'
import { PhotoFilter } from '../photo-filter'
import { PhotoMarks } from '../photo-marks'

describe('CullAlbum', () => {
  const plain = aPhoto({ id: 'plain' })
  const picked = aPhoto({ id: 'picked' })
  const lookedAt = aPhoto({ id: 'looked-at' })
  const video = aPhoto({ id: 'video', isVideo: true })
  const culled = aPhoto({ id: 'culled' })
  const photos = [plain, picked, lookedAt, video, culled]
  const album = new CullAlbum(
    photos,
    PhotoMarks.build({ pickedIds: ['picked'], culledIds: ['culled'] }),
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
    const getIds = (shownId: string | null) =>
      album.getListedPhotos(new PhotoFilter('unpicked'), shownId).map(({ id }) => id)

    it('lists the photos that pass the filter, in order', () => {
      expect(getIds(null)).toEqual(['plain', 'looked-at', 'video', 'culled'])
    })

    it('lists the photo shown among the others, though it fails the filter', () => {
      expect(getIds('picked')).toEqual(['plain', 'picked', 'looked-at', 'video', 'culled'])
    })

    it('gives the same array for all after a mark, so that the grid is not listed again', () => {
      const marked = album.setMark('plain', 'culled')

      expect(marked.getListedPhotos(new PhotoFilter(), null)).toBe(photos)
    })
  })

  it('counts in countHiddenUnpicked the unpicked of the year that the filter hides', () => {
    const portrait = { width: 3000, height: 4000 }
    const lastYear = '2025-05-01T10:00:00.000Z'
    const mixed = [
      plain,
      aPhoto({ id: 'hidden', ...portrait }),
      aPhoto({ id: 'picked', ...portrait }),
      aPhoto({ id: 'old', takenAt: lastYear, ...portrait }),
    ]
    const album = new CullAlbum(mixed, PhotoMarks.build({ pickedIds: ['picked'] }), new Set())

    expect(album.countHiddenUnpicked(new PhotoFilter('all', 2026, 'landscape'))).toBe(1)
  })

  describe('when the photos are of two years', () => {
    const early = aPhoto({ id: 'early', takenAt: '2019-06-01T10:00:00.000Z' })
    const late = aPhoto({ id: 'late', takenAt: '2021-06-01T10:00:00.000Z' })
    const twoYears = new CullAlbum([early, late], PhotoMarks.build(), new Set())

    it('keeps to the year given in getPhotosToGroup', () => {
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
    ['plain', 'picked', { pickedIds: ['picked', 'plain'], culledIds: ['culled'] }],
    ['picked', 'none', { pickedIds: [], culledIds: ['culled'] }],
    ['picked', 'culled', { pickedIds: [], culledIds: ['culled', 'picked'] }],
    ['culled', 'picked', { pickedIds: ['picked', 'culled'], culledIds: [] }],
  ] as const)('gives a photo one mark at most when setMark makes %s %s', (id, mark, expected) => {
    expect(album.setMark(id, mark).marks).toEqual(PhotoMarks.build(expected))
  })

  it.each([
    ['plain', 'culled', 'culled'],
    ['picked', 'culled', 'culled'],
    ['picked', 'picked', 'none'],
    ['culled', 'culled', 'none'],
  ] as const)('toggles %s with %s to %s in getToggledMark', (id, mark, expected) => {
    expect(album.getToggledMark(id, mark)).toBe(expected)
  })

  it('leaves a favourite unpicked when it is no longer culled', () => {
    const favourite = aPhoto({ id: 'favourite', isFavourite: true })
    const marks = PhotoMarks.build().setMark('favourite', 'culled')
    const album = new CullAlbum([favourite], marks, new Set())

    expect(album.getToggledMark('favourite', 'culled')).toBe('none')
  })

  it('keeps the earlier looked-at photos and adds these on markLookedAt', () => {
    expect(album.markLookedAt(['plain']).lookedAtIds).toEqual(new Set(['looked-at', 'plain']))
  })

  it('drops the photos and any marks on them on remove', () => {
    expect(album.remove(['picked', 'video', 'culled'])).toEqual(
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
