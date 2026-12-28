import { describe, expect, it } from 'vitest'
import { AddedAlbums } from '../added-albums'

describe('AddedAlbums', () => {
  it('leaves the original as it was from add', () => {
    const original = new AddedAlbums()

    original.add(['a'], 'Beach')

    expect(original.mergeInto({})).toEqual({})
  })

  describe('mergeInto', () => {
    it('puts the name after the names a photo has', () => {
      const added = new AddedAlbums().add(['a'], 'Beach')

      expect(added.mergeInto({ a: ['Prints'] })).toEqual({ a: ['Prints', 'Beach'] })
    })

    it('gives a photo without names its first', () => {
      const added = new AddedAlbums().add(['a'], 'Beach')

      expect(added.mergeInto({})).toEqual({ a: ['Beach'] })
    })

    it('does not repeat a name the photo has already', () => {
      const added = new AddedAlbums().add(['a'], 'Beach')

      expect(added.mergeInto({ a: ['Beach', 'Prints'] })).toEqual({ a: ['Beach', 'Prints'] })
    })

    it('keeps the same array for a photo that was not added', () => {
      const names = { a: ['Prints'], b: ['Prints'] }

      expect(new AddedAlbums().add(['a'], 'Beach').mergeInto(names).b).toBe(names.b)
    })

    it('gives a photo added twice both names, in order', () => {
      const added = new AddedAlbums().add(['a'], 'Prints').add(['a'], 'Beach')

      expect(added.mergeInto({})).toEqual({ a: ['Prints', 'Beach'] })
    })
  })
})
