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
    it('puts the last album at the top, though another was updated later', () => {
      const list = AlbumMenuList.build({ albums, lastAlbumId: 'beach' }, OPEN)

      expect(list).toEqual({ top: beach, others: [recipes, prints] })
    })

    it.each([
      ['is not listed', 'gone'],
      ['was never written', null],
    ])('puts the album updated last at the top when the last album %s', (_, lastAlbumId) => {
      const list = AlbumMenuList.build({ albums, lastAlbumId }, OPEN)

      expect(list.top).toBe(prints)
    })

    it('leaves out the full albums, though one is the last and was updated last', () => {
      const list = AlbumMenuList.build(
        { albums, lastAlbumId: 'prints' },
        new Set(['open', 'prints']),
      )

      expect(list).toEqual({ top: recipes, others: [beach] })
    })

    it('compares numbers in names as numbers', () => {
      const trips = ['Trip 9', 'Trip 10', 'Trip 2'].map((name) =>
        anAddableAlbum({ id: name, name }),
      )

      const list = AlbumMenuList.build({ albums: [...trips, beach], lastAlbumId: 'beach' }, OPEN)

      expect(list.others.map(({ name }) => name)).toEqual(['Trip 10', 'Trip 9', 'Trip 2'])
    })

    it('has no top and no others when there are no albums', () => {
      const list = AlbumMenuList.build({ albums: [], lastAlbumId: null }, OPEN)

      expect(list).toEqual({ top: null, others: [] })
    })
  })

  describe('filterByName', () => {
    const list = new AlbumMenuList(beach, [recipes, prints])

    it('keeps the names holding the text, whatever its capitals and the spaces around it', () => {
      expect(list.filterByName(' E ')).toEqual({ top: beach, others: [recipes] })
    })

    it('moves no other album to the top when the top one does not match', () => {
      expect(list.filterByName('r')).toEqual({ top: null, others: [recipes, prints] })
    })

    it('keeps every album when the text is blank', () => {
      expect(list.filterByName('  ')).toEqual({ top: beach, others: [recipes, prints] })
    })
  })

  describe('isEmpty', () => {
    it('is false when there is only a top album', () => {
      expect(new AlbumMenuList(beach, []).isEmpty()).toBe(false)
    })

    it('is false when there are only others', () => {
      expect(new AlbumMenuList(null, [beach]).isEmpty()).toBe(false)
    })

    it('is true when there is neither', () => {
      expect(new AlbumMenuList(null, []).isEmpty()).toBe(true)
    })
  })
})
