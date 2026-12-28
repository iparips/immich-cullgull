import { describe, expect, it } from 'vitest'
import { anAddableAlbum } from '../../../../../testUtils/an-addable-album'
import { AlbumMenuList } from '../album-menu-list'

const beach = anAddableAlbum({ id: 'beach', name: 'Beach', updatedAt: '2026-01-01T00:00:00.000Z' })
const prints = anAddableAlbum({
  id: 'prints',
  name: 'Prints',
  updatedAt: '2026-03-01T00:00:00.000Z',
})
const recipes = anAddableAlbum({
  id: 'recipes',
  name: 'Recipes',
  updatedAt: '2026-02-01T00:00:00.000Z',
})
const albums = [beach, prints, recipes]
const OPEN = new Set(['open'])

describe('AlbumMenuList', () => {
  describe('build', () => {
    it('puts the recent albums at the top, the latest first, though another was updated later', () => {
      const list = AlbumMenuList.build({ albums, recentAlbumIds: ['beach', 'recipes'] }, OPEN)

      expect(list).toEqual({ top: [beach, recipes], others: [prints] })
    })

    it('puts three at the top, passing over those that are full or not listed', () => {
      const more = [...albums, anAddableAlbum({ id: 'trips', name: 'Trips' })]
      const zoo = anAddableAlbum({ id: 'zoo', name: 'Zoo' })
      const recentAlbumIds = ['trips', 'gone', 'recipes', 'beach', 'prints', 'zoo']

      const list = AlbumMenuList.build(
        { albums: [...more, zoo], recentAlbumIds },
        new Set(['open', 'trips']),
      )

      expect(list).toEqual({ top: [recipes, beach, prints], others: [zoo] })
    })

    it.each([
      ['is listed', ['gone']],
      ['was ever added to', []],
    ])('puts the album updated last at the top when no recent one %s', (_, recentAlbumIds) => {
      const list = AlbumMenuList.build({ albums, recentAlbumIds }, OPEN)

      expect(list.top).toEqual([prints])
    })

    it('leaves out the full albums, though one is the last and was updated last', () => {
      const list = AlbumMenuList.build(
        { albums, recentAlbumIds: ['prints'] },
        new Set(['open', 'prints']),
      )

      expect(list).toEqual({ top: [recipes], others: [beach] })
    })

    it('compares numbers in names as numbers', () => {
      const trips = ['Trip 9', 'Trip 10', 'Trip 2'].map((name) =>
        anAddableAlbum({ id: name, name }),
      )

      const list = AlbumMenuList.build(
        { albums: [...trips, beach], recentAlbumIds: ['beach'] },
        OPEN,
      )

      expect(list.others.map(({ name }) => name)).toEqual(['Trip 10', 'Trip 9', 'Trip 2'])
    })

    it('has none at the top and no others when there are no albums', () => {
      const list = AlbumMenuList.build({ albums: [], recentAlbumIds: [] }, OPEN)

      expect(list).toEqual({ top: [], others: [] })
    })
  })

  describe('filterByName', () => {
    const list = new AlbumMenuList([beach], [recipes, prints])

    it('keeps the names holding the text, whatever its capitals and the spaces around it', () => {
      expect(list.filterByName(' E ')).toEqual({ top: [beach], others: [recipes] })
    })

    it('moves no other album to the top when the top one does not match', () => {
      expect(list.filterByName('r')).toEqual({ top: [], others: [recipes, prints] })
    })

    it('keeps every album when the text is blank', () => {
      expect(list.filterByName('  ')).toEqual({ top: [beach], others: [recipes, prints] })
    })
  })

  describe('isEmpty', () => {
    it('is false when there is only a top album', () => {
      expect(new AlbumMenuList([beach], []).isEmpty()).toBe(false)
    })

    it('is false when there are only others', () => {
      expect(new AlbumMenuList([], [beach]).isEmpty()).toBe(false)
    })

    it('is true when there is neither', () => {
      expect(new AlbumMenuList([], []).isEmpty()).toBe(true)
    })
  })
})
