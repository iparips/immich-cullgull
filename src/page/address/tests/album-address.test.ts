import { describe, expect, it } from 'vitest'
import { PhotoFilter } from '../../../culling'
import { GridArrangement } from '../../hooks/grid/grid-arrangement'
import { AlbumAddress } from '../album-address'

const parse = (path: string, historyState: unknown = null) => {
  const { pathname, search } = new URL(path, 'http://localhost')
  return AlbumAddress.parse({ pathname, search }, historyState)
}

describe('AlbumAddress', () => {
  const grid = AlbumAddress.build('album-1')
  const filtered = grid.arrange(new GridArrangement(new PhotoFilter('picked', 2021)))
  const views = [
    ['the grid', (address: AlbumAddress) => address.moveToGrid(), ''],
    ['a photo', (address: AlbumAddress) => address.moveToPhoto('photo_1'), '/photo/photo_1'],
    ['a group', (address: AlbumAddress) => address.moveToGroup('group-1'), '/compare/group-1'],
    [
      'a comparison',
      (address: AlbumAddress) => address.moveToComparison(['photo-1', 'photo-2']),
      '/compare',
    ],
    ['the weekly picks', (address: AlbumAddress) => address.moveToWeeklyPicks(), '/weekly-picks'],
  ] as const

  it('has the path of the grid alone for an album just chosen', () => {
    expect(grid.getPath()).toBe('/album/album-1')
  })

  describe.each([
    ['no filter', grid, ''],
    ['filters', filtered, '?show=picked&year=2021'],
  ])('with %s', (_, start, search) => {
    it.each(views)('writes %s, and reads it back', (__, moveFn, path) => {
      const address = moveFn(start)

      expect(address.getPath()).toBe(`/album/album-1${path}${search}`)
      expect(parse(address.getPath(), address.getHistoryState())).toEqual(address)
    })
  })

  it('keeps the photo when other filters are chosen', () => {
    const arranged = grid.moveToPhoto('photo-1').arrange(filtered.arrangement)

    expect(arranged.getPath()).toBe('/album/album-1/photo/photo-1?show=picked&year=2021')
  })

  it.each([
    ['nothing', null],
    ['something else', { scroll: 9 }],
    ['no list', { comparedIds: 'photo-1' }],
    ['no photo', { comparedIds: [] }],
    ['no IDs in its list', { comparedIds: [1] }],
  ])('reads a comparison kept with %s as the grid', (_, historyState) => {
    expect(parse('/album/album-1/compare', historyState)).toEqual(grid)
  })

  it.each([
    '/',
    '/settings',
    '/album/',
    '/album/album-1/',
    '/album/album-1/photo',
    '/album/album-1/weekly-picks/photo-1',
    '/album/album-1/photo/photo-1/more',
    '/album/album%2F1',
    '/album/album.1',
  ])('reads %s as the list of albums', (path) => {
    expect(parse(path)).toBeNull()
  })

  describe('replacePhotos', () => {
    const findId = (id: string) => (id === 'photo-1' ? 'photo-9' : id)

    it.each([
      ['an open photo', filtered.moveToPhoto('photo-1'), filtered.moveToPhoto('photo-9')],
      [
        'one of those compared',
        filtered.moveToComparison(['photo-1', 'photo-2']),
        filtered.moveToComparison(['photo-9', 'photo-2']),
      ],
    ])('changes the ID of %s, and keeps the filters', (_, address, expected) => {
      expect(address.replacePhotos(findId)).toEqual(expected)
    })

    it.each([
      ['no ID changes', grid.moveToPhoto('photo-2')],
      ['it is of a group', grid.moveToGroup('photo-1')],
    ])('returns the same address when %s', (_, address) => {
      expect(address.replacePhotos(findId)).toBe(address)
    })
  })

  it('leaves out a parameter it does not know', () => {
    expect(parse('/album/album-1?zoom=2&year=2021')?.getPath()).toBe('/album/album-1?year=2021')
  })
})
