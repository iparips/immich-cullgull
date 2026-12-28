import { describe, expect, it } from 'vitest'
import { AlbumSorter } from '../album-sorter'

describe('AlbumSorter', () => {
  const albums = [
    { id: 'b', name: 'B', photoCount: 1, createdAt: '2026-01-01T00:00:00.000Z' },
    { id: 'c', name: 'C', photoCount: 3, createdAt: '2026-02-01T00:00:00.000Z' },
    { id: 'a', name: 'A', photoCount: 2, createdAt: '2026-03-01T00:00:00.000Z' },
  ]

  it.each([
    ['newest', ['a', 'c', 'b']],
    ['oldest', ['b', 'c', 'a']],
    ['name-a-z', ['a', 'b', 'c']],
    ['name-z-a', ['c', 'b', 'a']],
    ['most-photos', ['c', 'a', 'b']],
    ['fewest-photos', ['b', 'a', 'c']],
  ] as const)('sorts by %s', (order, expected) => {
    expect(AlbumSorter.sort(albums, order).map(({ id }) => id)).toEqual(expected)
  })

  it('sorts by name from Z to A, comparing numbers as numbers, with sortByName', () => {
    const named = ['trip 9', 'Beach', 'Trip 10'].map((name) => ({ id: name, name }))

    expect(AlbumSorter.sortByName(named).map(({ name }) => name)).toEqual([
      'Trip 10',
      'trip 9',
      'Beach',
    ])
  })
})
